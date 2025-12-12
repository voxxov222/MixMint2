import { corsHeaders } from '../_shared/cors.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { prompt, imageUrl, duration = 6, model = 'google/veo-3.1' } = await req.json();

    if (!prompt && !imageUrl) {
      return new Response(
        JSON.stringify({ error: 'Either prompt or imageUrl is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Generating video with:', { hasPrompt: !!prompt, hasImage: !!imageUrl, duration, model });

    const baseUrl = Deno.env.get('ONSPACE_AI_BASE_URL');
    const apiKey = Deno.env.get('ONSPACE_AI_API_KEY');

    if (!baseUrl || !apiKey) {
      throw new Error('OnSpace AI credentials not configured');
    }

    // Prepare video generation prompt with cinematic enhancements
    let videoPrompt = prompt;
    if (!videoPrompt && imageUrl) {
      videoPrompt = 'Cinematic animation with smooth dynamic movement, professional lighting, high-quality effects, fluid motion';
    } else {
      // Enhance prompt for better results
      videoPrompt = `${prompt}. Cinematic quality, smooth animation, professional lighting, high detail, realistic motion`;
    }

    // Determine model endpoint and parameters
    let modelEndpoint = `${baseUrl}/models/${model}/predictions`;
    let requestBody: any;

    if (model.includes('veo-3')) {
      // Google Veo models
      requestBody = {
        input: {
          prompt: videoPrompt,
          duration: duration,
          resolution: '1080p',
          ...(imageUrl && { image: imageUrl }),
        },
      };
    } else {
      // OpenAI Sora models
      requestBody = {
        input: {
          prompt: videoPrompt,
          seconds: duration,
          aspect_ratio: '1:1',
          ...(imageUrl && { input_reference: imageUrl }),
        },
      };
    }

    console.log('Using model:', model);
    console.log('Enhanced prompt:', videoPrompt);

    // Create prediction for video generation
    const createResponse = await fetch(modelEndpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!createResponse.ok) {
      const errorText = await createResponse.text();
      console.error('Video creation error:', errorText);
      throw new Error(`Video API: ${errorText}`);
    }

    const predictionData = await createResponse.json();
    const predictionId = predictionData.id;

    console.log('Prediction created:', predictionId);

    // Poll for completion with longer timeout for high-quality animations
    let attempts = 0;
    const maxAttempts = 90; // 90 attempts = ~3 minutes max wait for cinematic quality
    let videoUrl = null;

    while (attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds between polls

      const statusResponse = await fetch(`${baseUrl}/predictions/${predictionId}`, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
        },
      });

      if (!statusResponse.ok) {
        const errorText = await statusResponse.text();
        console.error('Status check error:', errorText);
        throw new Error(`Status check failed: ${errorText}`);
      }

      const statusData = await statusResponse.json();
      console.log('Status:', statusData.status, '- Attempt:', attempts + 1);

      if (statusData.status === 'succeeded') {
        const replicateUrl = statusData.output;
        
        if (!replicateUrl) {
          throw new Error('No video URL in successful response');
        }

        // Download video from Replicate
        console.log('Downloading video from:', replicateUrl);
        const videoResponse = await fetch(replicateUrl);
        if (!videoResponse.ok) {
          throw new Error('Failed to download video from Replicate');
        }

        const videoBlob = await videoResponse.blob();
        const videoArrayBuffer = await videoBlob.arrayBuffer();

        // Upload to Supabase Storage
        const supabase = createClient(
          Deno.env.get('SUPABASE_URL') ?? '',
          Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        );

        const fileName = `${Date.now()}_${predictionId}.mp4`;
        console.log('Uploading to Supabase Storage:', fileName);
        
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('videos')
          .upload(fileName, videoArrayBuffer, {
            contentType: 'video/mp4',
            upsert: true,
          });

        if (uploadError) {
          console.error('Upload error:', uploadError);
          throw new Error(`Storage upload failed: ${uploadError.message}`);
        }

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
          .from('videos')
          .getPublicUrl(fileName);

        videoUrl = publicUrl;
        console.log('Video uploaded to Supabase:', publicUrl);
        break;
      } else if (statusData.status === 'failed') {
        throw new Error(`Video generation failed: ${statusData.error || 'Unknown error'}`);
      }

      attempts++;
    }

    if (!videoUrl) {
      throw new Error('Video generation timed out after 3 minutes');
    }

    return new Response(
      JSON.stringify({ 
        videoUrl,
        predictionId,
        model,
        duration,
        success: true,
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error generating video:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message || 'Failed to generate video',
        success: false,
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
