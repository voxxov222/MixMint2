import { corsHeaders } from '../_shared/cors.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { prompt, imageUrl, action = 'create' } = await req.json();

    if (!prompt && !imageUrl) {
      return new Response(
        JSON.stringify({ error: 'Either prompt or imageUrl is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Generating video with:', { hasPrompt: !!prompt, hasImage: !!imageUrl, action });

    const baseUrl = Deno.env.get('ONSPACE_AI_BASE_URL');
    const apiKey = Deno.env.get('ONSPACE_AI_API_KEY');

    if (!baseUrl || !apiKey) {
      throw new Error('OnSpace AI credentials not configured');
    }

    // Prepare video generation prompt
    let videoPrompt = prompt;
    if (!videoPrompt && imageUrl) {
      videoPrompt = 'Animate this image with dynamic movement, add effects like floating, glowing, or subtle motion';
    }

    // Create prediction for video generation
    const createResponse = await fetch(`${baseUrl}/models/openai/sora-2/predictions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        input: {
          prompt: videoPrompt,
          seconds: 4,
          aspect_ratio: '1:1',
          ...(imageUrl && { input_reference: imageUrl }),
        },
      }),
    });

    if (!createResponse.ok) {
      const errorText = await createResponse.text();
      console.error('Video creation error:', errorText);
      throw new Error(`Video API: ${errorText}`);
    }

    const predictionData = await createResponse.json();
    const predictionId = predictionData.id;

    console.log('Prediction created:', predictionId);

    // Poll for completion
    let attempts = 0;
    const maxAttempts = 60; // 60 attempts = ~2 minutes max wait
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
      console.log('Status:', statusData.status);

      if (statusData.status === 'succeeded') {
        const replicateUrl = statusData.output;
        
        if (!replicateUrl) {
          throw new Error('No video URL in successful response');
        }

        // Download video from Replicate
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
      throw new Error('Video generation timed out');
    }

    return new Response(
      JSON.stringify({ 
        videoUrl,
        predictionId,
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
