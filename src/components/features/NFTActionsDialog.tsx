import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Input } from '../ui/input';
import { NFT } from '../../types/nft';
import { 
  Download, 
  Share2, 
  Wand2, 
  Sparkles, 
  Copy, 
  FileJson,
  Loader2,
  X,
  Twitter,
  Facebook,
  MessageCircle,
  Video
} from 'lucide-react';
import { useToast } from '../../hooks/use-toast';
import { supabase } from '../../lib/supabase';
import { FunctionsHttpError } from '@supabase/supabase-js';
import { useNFTStore } from '../../stores/nftStore';
import { upload } from 'thirdweb/storage';
import { thirdwebClient } from '../../lib/thirdweb';

interface NFTActionsDialogProps {
  nft: NFT;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function NFTActionsDialog({ nft, open, onOpenChange }: NFTActionsDialogProps) {
  const [activeTab, setActiveTab] = useState<'animate' | 'remix' | 'download' | 'share'>('animate');
  const [selectedAnimation, setSelectedAnimation] = useState('');
  const [animationPrompt, setAnimationPrompt] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);
  const [remixPrompt, setRemixPrompt] = useState('');
  const [isRemixing, setIsRemixing] = useState(false);
  const { toast } = useToast();
  const { addNFT, updateNFT } = useNFTStore();

  const animationPresets = [
    { 
      id: 'magic-float', 
      name: '✨ Magic Float', 
      emoji: '✨',
      prompt: 'The character smoothly floats upward with mystical sparkles and glowing particles surrounding them, gentle rotation, ethereal atmosphere, magical energy flowing',
      duration: 8,
      model: 'google/veo-3.1'
    },
    { 
      id: 'power-blast', 
      name: '💥 Power Blast', 
      emoji: '💥',
      prompt: 'Explosive energy burst from the character with dynamic camera shake, lightning effects, glowing aura, powerful shockwave animation, epic action scene',
      duration: 6,
      model: 'google/veo-3.1'
    },
    { 
      id: 'fire-breathing', 
      name: '🔥 Fire Breathing', 
      emoji: '🔥',
      prompt: 'Character breathes intense realistic fire with heat distortion, glowing embers, smoke effects, dramatic lighting, cinematic flames',
      duration: 6,
      model: 'google/veo-3.1'
    },
    { 
      id: 'kiss-camera', 
      name: '😘 Kiss Camera', 
      emoji: '😘',
      prompt: 'Character blows a romantic kiss toward camera with flying hearts, sparkles, smooth zoom in, soft lighting, charming expression',
      duration: 5,
      model: 'openai/sora-2'
    },
    { 
      id: 'dance-move', 
      name: '💃 Dance Move', 
      emoji: '💃',
      prompt: 'Character performs energetic dance moves with rhythm, dynamic poses, colorful background effects, upbeat atmosphere, fluid movement',
      duration: 8,
      model: 'google/veo-3.1'
    },
    { 
      id: 'transform', 
      name: '🎭 Transform', 
      emoji: '🎭',
      prompt: 'Character undergoes magical transformation with swirling energy, particle effects, color shifts, dramatic lighting changes, cinematic reveal',
      duration: 8,
      model: 'google/veo-3.1'
    },
    { 
      id: 'epic-entrance', 
      name: '⚡ Epic Entrance', 
      emoji: '⚡',
      prompt: 'Character makes dramatic entrance with speed lines, impact effects, camera zoom, confident pose, epic atmosphere, powerful presence',
      duration: 6,
      model: 'openai/sora-2'
    },
    { 
      id: 'cute-wave', 
      name: '👋 Cute Wave', 
      emoji: '👋',
      prompt: 'Character waves adorably with cheerful expression, bouncy movement, cute sound effect visualization, warm atmosphere, friendly energy',
      duration: 5,
      model: 'openai/sora-2'
    },
    { 
      id: 'superhero', 
      name: '🦸 Superhero', 
      emoji: '🦸',
      prompt: 'Character strikes heroic pose with cape flowing, dramatic wind effects, lightning backdrop, powerful stance, cinematic hero moment',
      duration: 6,
      model: 'google/veo-3.1'
    },
    { 
      id: 'laugh', 
      name: '😂 Laugh', 
      emoji: '😂',
      prompt: 'Character laughs heartily with joyful expression, shake effect, tears of joy, infectious energy, vibrant atmosphere',
      duration: 5,
      model: 'openai/sora-2'
    },
    { 
      id: 'matrix-dodge', 
      name: '🕶️ Matrix Dodge', 
      emoji: '🕶️',
      prompt: 'Character performs slow-motion dodge with bullet time effect, code rain background, dramatic camera angle, cinematic action',
      duration: 8,
      model: 'google/veo-3.1'
    },
    { 
      id: 'surprise', 
      name: '😲 Surprise', 
      emoji: '😲',
      prompt: 'Character shows shocked expression with exaggerated reaction, zoom in, comic effect lines, dramatic lighting, expressive animation',
      duration: 4,
      model: 'openai/sora-2'
    },
  ];

  const handleGenerateAnimation = async () => {
    if (!animationPrompt.trim()) {
      toast({
        title: 'Prompt Required',
        description: 'Please enter an animation prompt or select a preset.',
        variant: 'destructive',
      });
      return;
    }

    setIsAnimating(true);

    try {
      console.log('Starting video generation...');
      console.log('Animation prompt:', animationPrompt);
      
      // First, upload the current image to get a public URL (if it's base64)
      let publicImageUrl = nft.imageUrl;
      
      if (nft.imageUrl.startsWith('data:')) {
        // Convert base64 to blob and upload to Supabase Storage temporarily
        const base64Data = nft.imageUrl.split(',')[1];
        const byteCharacters = atob(base64Data);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: 'image/png' });
        
        const formData = new FormData();
        formData.append('file', blob, 'temp-image.png');
        
        // Upload to temp location
        const fileName = `temp_${Date.now()}.png`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('videos')
          .upload(fileName, blob, {
            contentType: 'image/png',
          });
        
        if (uploadError) {
          throw new Error('Failed to upload image for animation');
        }
        
        const { data: { publicUrl } } = supabase.storage
          .from('videos')
          .getPublicUrl(fileName);
        
        publicImageUrl = publicUrl;
      }

      console.log('Calling generate-video function with imageUrl:', publicImageUrl);
      
      // Get selected preset for advanced options
      const selectedPreset = animationPresets.find(p => p.id === selectedAnimation);
      
      const { data, error } = await supabase.functions.invoke('generate-video', {
        body: { 
          prompt: animationPrompt.trim(),
          imageUrl: publicImageUrl,
          duration: selectedPreset?.duration || 6,
          model: selectedPreset?.model || 'google/veo-3.1',
        },
      });

      console.log('Function response:', { data, error });

      if (error) {
        let errorMessage = error.message;
        if (error instanceof FunctionsHttpError) {
          try {
            const statusCode = error.context?.status ?? 500;
            const textContent = await error.context?.text();
            console.error('Function error details:', { statusCode, textContent });
            errorMessage = `[Code: ${statusCode}] ${textContent || error.message || 'Unknown error'}`;
          } catch (e) {
            console.error('Error reading response:', e);
            errorMessage = `${error.message || 'Failed to read response'}`;
          }
        }
        throw new Error(errorMessage);
      }

      if (!data?.videoUrl) {
        console.error('No video URL in response:', data);
        throw new Error('No video was generated');
      }

      console.log('Video generated successfully:', data.videoUrl);

      // Update the NFT with video URL
      updateNFT(nft.id, { videoUrl: data.videoUrl });

      toast({
        title: 'Animation Created!',
        description: 'Your NFT is now animated with real video!',
      });

      setAnimationPrompt('');
      setSelectedAnimation('');
    } catch (error: any) {
      console.error('Animation error:', error);
      toast({
        title: 'Animation Failed',
        description: error.message || 'Failed to create animation. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsAnimating(false);
    }
  };

  const handleDownload = (format: 'original' | 'json' | 'video') => {
    if (format === 'original') {
      const link = document.createElement('a');
      link.href = nft.imageUrl;
      link.download = `${nft.title.replace(/\s+/g, '-')}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast({
        title: 'Downloaded!',
        description: 'Your NFT image has been downloaded.',
      });
    } else if (format === 'video' && nft.videoUrl) {
      const link = document.createElement('a');
      link.href = nft.videoUrl;
      link.download = `${nft.title.replace(/\s+/g, '-')}-animated.mp4`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast({
        title: 'Downloaded!',
        description: 'Your animated NFT video has been downloaded.',
      });
    } else if (format === 'json') {
      const metadata = {
        name: nft.title,
        description: nft.description,
        image: nft.ipfsUri || nft.imageUrl,
        attributes: {
          createdAt: nft.createdAt,
          id: nft.id,
        },
      };
      
      const blob = new Blob([JSON.stringify(metadata, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${nft.title.replace(/\s+/g, '-')}-metadata.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({
        title: 'Metadata Exported!',
        description: 'NFT metadata downloaded as JSON.',
      });
    }
  };

  const handleCopyImage = async () => {
    try {
      const base64Data = nft.imageUrl.split(',')[1];
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'image/png' });
      
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob })
      ]);
      
      toast({
        title: 'Copied!',
        description: 'Image copied to clipboard.',
      });
    } catch (error) {
      toast({
        title: 'Copy Failed',
        description: 'Could not copy image to clipboard.',
        variant: 'destructive',
      });
    }
  };

  const handleShare = (platform: 'twitter' | 'facebook' | 'whatsapp' | 'link') => {
    const shareText = `Check out my NFT: ${nft.title}`;
    const shareUrl = window.location.href;

    switch (platform) {
      case 'twitter':
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`, '_blank');
        break;
      case 'facebook':
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, '_blank');
        break;
      case 'whatsapp':
        window.open(`https://wa.me/?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`, '_blank');
        break;
      case 'link':
        navigator.clipboard.writeText(shareUrl);
        toast({
          title: 'Link Copied!',
          description: 'Share link copied to clipboard.',
        });
        break;
    }
  };

  const handleRemix = async () => {
    if (!remixPrompt.trim()) {
      toast({
        title: 'Prompt Required',
        description: 'Please enter a remix prompt.',
        variant: 'destructive',
      });
      return;
    }

    setIsRemixing(true);

    try {
      const { data, error } = await supabase.functions.invoke('generate-image', {
        body: { prompt: remixPrompt.trim() },
      });

      if (error) {
        let errorMessage = error.message;
        if (error instanceof FunctionsHttpError) {
          try {
            const statusCode = error.context?.status ?? 500;
            const textContent = await error.context?.text();
            errorMessage = `[Code: ${statusCode}] ${textContent || error.message || 'Unknown error'}`;
          } catch {
            errorMessage = `${error.message || 'Failed to read response'}`;
          }
        }
        throw new Error(errorMessage);
      }

      if (!data?.imageUrl) {
        throw new Error('No image was generated');
      }

      // Upload to IPFS
      const base64Data = data.imageUrl.split(',')[1];
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'image/png' });
      const file = new File([blob], `nft-remix-${Date.now()}.png`, { type: 'image/png' });

      let ipfsUri: string | undefined;
      try {
        ipfsUri = await upload({
          client: thirdwebClient,
          files: [file],
        });
      } catch (error) {
        console.error('IPFS upload error:', error);
      }

      const remixedNFT: NFT = {
        id: Date.now().toString(),
        imageUrl: data.imageUrl,
        ipfsUri,
        title: `${nft.title} (Remix)`,
        description: data.description || remixPrompt,
        createdAt: new Date().toISOString(),
      };

      addNFT(remixedNFT);

      toast({
        title: 'Remix Created!',
        description: 'Your remixed NFT has been added to your gallery.',
      });

      setRemixPrompt('');
      onOpenChange(false);
    } catch (error: any) {
      console.error('Remix error:', error);
      toast({
        title: 'Remix Failed',
        description: error.message || 'Failed to remix NFT. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsRemixing(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] glass-strong max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl text-gradient">{nft.title}</DialogTitle>
        </DialogHeader>

        <div className="flex gap-2 border-b border-border/50 pb-4">
          <Button
            variant={activeTab === 'animate' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab('animate')}
            className={activeTab === 'animate' ? 'bg-gradient-web3' : ''}
          >
            <Sparkles className="w-4 h-4 mr-2" />
            Animate
          </Button>
          <Button
            variant={activeTab === 'remix' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab('remix')}
            className={activeTab === 'remix' ? 'bg-gradient-web3' : ''}
          >
            <Wand2 className="w-4 h-4 mr-2" />
            Remix
          </Button>
          <Button
            variant={activeTab === 'download' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab('download')}
            className={activeTab === 'download' ? 'bg-gradient-web3' : ''}
          >
            <Download className="w-4 h-4 mr-2" />
            Download
          </Button>
          <Button
            variant={activeTab === 'share' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab('share')}
            className={activeTab === 'share' ? 'bg-gradient-web3' : ''}
          >
            <Share2 className="w-4 h-4 mr-2" />
            Share
          </Button>
        </div>

        <div className="py-4">
          {activeTab === 'animate' && (
            <div className="space-y-4">
              <div className="aspect-square rounded-lg overflow-hidden border-2 border-primary/20">
                {nft.videoUrl ? (
                  <video
                    src={nft.videoUrl}
                    controls
                    autoPlay
                    loop
                    muted
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src={nft.imageUrl}
                    alt={nft.title}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>

              {nft.videoUrl ? (
                <div className="text-center p-4 bg-green-500/10 rounded-lg border border-green-500/20">
                  <Video className="w-8 h-8 mx-auto mb-2 text-green-400" />
                  <p className="text-sm text-green-400 font-medium">Animated Video Created!</p>
                  <p className="text-xs text-muted-foreground mt-1">Your NFT now has real video animation</p>
                </div>
              ) : (
                <>
                  <div className="space-y-3">
                    <p className="text-sm font-medium flex items-center gap-2">
                      <Sparkles className="w-4 h-4" />
                      Choose Advanced Animation:
                    </p>
                    <div className="grid grid-cols-2 gap-2 max-h-[300px] overflow-y-auto pr-2">
                      {animationPresets.map((preset) => (
                        <Button
                          key={preset.id}
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setAnimationPrompt(preset.prompt);
                            setSelectedAnimation(preset.id);
                          }}
                          className={`justify-start h-auto py-3 hover:bg-primary/10 ${
                            selectedAnimation === preset.id ? 'bg-primary/20 border-primary' : ''
                          }`}
                        >
                          <div className="flex flex-col items-start gap-1 text-left">
                            <span className="text-base">{preset.emoji}</span>
                            <span className="text-xs font-medium">{preset.name}</span>
                          </div>
                        </Button>
                      ))}
                    </div>
                  </div>

                  <Textarea
                    placeholder="Or describe your custom animation... (e.g., 'Character performs epic superhero landing with dust clouds and impact crater')"
                    value={animationPrompt}
                    onChange={(e) => setAnimationPrompt(e.target.value)}
                    className="min-h-[80px] bg-background/50"
                    disabled={isAnimating}
                  />

                  <Button
                    onClick={handleGenerateAnimation}
                    disabled={isAnimating}
                    className="w-full bg-gradient-neon hover:opacity-90"
                    size="lg"
                  >
                    {isAnimating ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Creating Cinematic Animation... (1-3 minutes)
                      </>
                    ) : (
                      <>
                        <Video className="w-5 h-5 mr-2" />
                        Generate Professional Animation
                      </>
                    )}
                  </Button>

                  <p className="text-xs text-muted-foreground text-center">
                    ✨ Creates Hollywood-quality animated videos using Google Veo-3.1 & Sora-2!
                  </p>
                </>
              )}
            </div>
          )}

          {activeTab === 'remix' && (
            <div className="space-y-4">
              <div className="aspect-square rounded-lg overflow-hidden border-2 border-primary/20">
                <img
                  src={nft.imageUrl}
                  alt={nft.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <Textarea
                placeholder={`Remix this artwork... (e.g., "Make it cyberpunk style" or "Add neon colors")`}
                value={remixPrompt}
                onChange={(e) => setRemixPrompt(e.target.value)}
                className="min-h-[100px] bg-background/50"
                disabled={isRemixing}
              />
              <Button
                onClick={handleRemix}
                disabled={isRemixing}
                className="w-full bg-gradient-neon hover:opacity-90"
              >
                {isRemixing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Remixing...
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4 mr-2" />
                    Create Remix
                  </>
                )}
              </Button>
            </div>
          )}

          {activeTab === 'download' && (
            <div className="space-y-4">
              <div className="aspect-square rounded-lg overflow-hidden border-2 border-primary/20 mb-4">
                <img
                  src={nft.imageUrl}
                  alt={nft.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="grid gap-3">
                <Button
                  variant="outline"
                  onClick={() => handleDownload('original')}
                  className="w-full justify-start glass hover:glass-strong"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download Original Image
                </Button>
                {nft.videoUrl && (
                  <Button
                    variant="outline"
                    onClick={() => handleDownload('video')}
                    className="w-full justify-start glass hover:glass-strong bg-green-500/5 border-green-500/20"
                  >
                    <Video className="w-4 h-4 mr-2" />
                    Download Animated Video
                  </Button>
                )}
                <Button
                  variant="outline"
                  onClick={() => handleDownload('json')}
                  className="w-full justify-start glass hover:glass-strong"
                >
                  <FileJson className="w-4 h-4 mr-2" />
                  Export Metadata (JSON)
                </Button>
                <Button
                  variant="outline"
                  onClick={handleCopyImage}
                  className="w-full justify-start glass hover:glass-strong"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copy Image to Clipboard
                </Button>
              </div>
            </div>
          )}

          {activeTab === 'share' && (
            <div className="space-y-4">
              <div className="aspect-square rounded-lg overflow-hidden border-2 border-primary/20 mb-4">
                <img
                  src={nft.imageUrl}
                  alt={nft.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="grid gap-3">
                <Button
                  variant="outline"
                  onClick={() => handleShare('twitter')}
                  className="w-full justify-start glass hover:glass-strong"
                >
                  <Twitter className="w-4 h-4 mr-2" />
                  Share on Twitter
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleShare('facebook')}
                  className="w-full justify-start glass hover:glass-strong"
                >
                  <Facebook className="w-4 h-4 mr-2" />
                  Share on Facebook
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleShare('whatsapp')}
                  className="w-full justify-start glass hover:glass-strong"
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Share on WhatsApp
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleShare('link')}
                  className="w-full justify-start glass hover:glass-strong"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copy Share Link
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
