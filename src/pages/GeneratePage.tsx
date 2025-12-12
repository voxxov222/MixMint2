import { useState } from 'react';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Input } from '../components/ui/input';
import { useToast } from '../hooks/use-toast';
import { Sparkles, Loader2, Wand2, ImagePlus, Upload } from 'lucide-react';
import { useNFTStore } from '../stores/nftStore';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { FunctionsHttpError } from '@supabase/supabase-js';
import { upload } from 'thirdweb/storage';
import { thirdwebClient } from '../lib/thirdweb';

export default function GeneratePage() {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [ipfsUri, setIpfsUri] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [nftTitle, setNftTitle] = useState('');
  const [nftDescription, setNftDescription] = useState('');
  const { toast } = useToast();
  const { addNFT } = useNFTStore();
  const navigate = useNavigate();

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast({
        title: 'Prompt Required',
        description: 'Please enter a description for your artwork.',
        variant: 'destructive',
      });
      return;
    }

    setIsGenerating(true);
    setGeneratedImage(null);

    try {
      const { data, error } = await supabase.functions.invoke('generate-image', {
        body: { prompt: prompt.trim() },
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

      setGeneratedImage(data.imageUrl);
      setNftDescription(data.description || 'AI-generated artwork');
      setNftTitle(`NFT #${Date.now()}`);

      toast({
        title: 'Image Generated!',
        description: 'Uploading to IPFS...',
      });

      // Upload to IPFS
      await uploadToIPFS(data.imageUrl);
    } catch (error: any) {
      console.error('Generation error:', error);
      toast({
        title: 'Generation Failed',
        description: error.message || 'Failed to generate image. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const uploadToIPFS = async (base64Image: string) => {
    setIsUploading(true);
    try {
      // Convert base64 to blob
      const base64Data = base64Image.split(',')[1];
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'image/png' });
      
      // Create file from blob
      const file = new File([blob], `nft-${Date.now()}.png`, { type: 'image/png' });

      // Upload to IPFS
      const uri = await upload({
        client: thirdwebClient,
        files: [file],
      });

      setIpfsUri(uri);
      
      toast({
        title: 'Uploaded to IPFS!',
        description: 'Your artwork is stored on decentralized storage.',
      });
    } catch (error: any) {
      console.error('IPFS upload error:', error);
      toast({
        title: 'IPFS Upload Warning',
        description: 'Failed to upload to IPFS. You can still save locally.',
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleMint = () => {
    if (!generatedImage) {
      toast({
        title: 'No Image',
        description: 'Please generate an image first.',
        variant: 'destructive',
      });
      return;
    }

    if (!nftTitle.trim()) {
      toast({
        title: 'Title Required',
        description: 'Please enter a title for your NFT.',
        variant: 'destructive',
      });
      return;
    }

    const newNFT = {
      id: Date.now().toString(),
      imageUrl: generatedImage,
      ipfsUri: ipfsUri || undefined,
      title: nftTitle.trim(),
      description: nftDescription.trim() || 'AI-generated artwork',
      createdAt: new Date().toISOString(),
    };

    addNFT(newNFT);
    
    toast({
      title: 'NFT Minted!',
      description: 'Your artwork has been added to your collection.',
    });

    // Reset form
    setPrompt('');
    setGeneratedImage(null);
    setIpfsUri(null);
    setNftTitle('');
    setNftDescription('');

    navigate('/gallery');
  };

  return (
    <main className="container mx-auto px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12 animate-slide-up">
          <h1 className="text-5xl font-bold mb-4">
            Generate Your <span className="text-gradient">NFT</span>
          </h1>
          <p className="text-lg text-muted-foreground">
            Create unique AI-powered artwork using Google Mixboard
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Step 1: Generate */}
          <div className="glass-strong rounded-2xl p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-gradient-web3 flex items-center justify-center text-white font-bold">
                1
              </div>
              <h2 className="text-2xl font-bold">Generate Image</h2>
            </div>
            
            <Textarea
              placeholder="Describe your NFT artwork... (e.g., 'A cyberpunk city at sunset with neon lights')"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="min-h-[120px] mb-4 bg-background/50"
              disabled={isGenerating}
            />

            <Button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full bg-gradient-web3 hover:opacity-90 transition-opacity"
              size="lg"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Wand2 className="w-5 h-5 mr-2" />
                  Generate with AI
                </>
              )}
            </Button>

            <p className="text-sm text-muted-foreground mt-4 text-center">
              Powered by OnSpace AI
            </p>
          </div>

          {/* Step 2: Preview & Mint */}
          <div className="glass-strong rounded-2xl p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-gradient-neon flex items-center justify-center text-white font-bold">
                2
              </div>
              <h2 className="text-2xl font-bold">Mint NFT</h2>
            </div>

            {generatedImage ? (
              <div className="space-y-4">
                <div className="aspect-square rounded-lg overflow-hidden border-2 border-primary/20 relative">
                  <img
                    src={generatedImage}
                    alt="Generated artwork"
                    className="w-full h-full object-cover"
                  />
                  {isUploading && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                      <div className="text-center">
                        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-white" />
                        <p className="text-white text-sm">Uploading to IPFS...</p>
                      </div>
                    </div>
                  )}
                  {ipfsUri && (
                    <div className="absolute top-2 right-2 bg-green-500/90 text-white px-3 py-1 rounded-full text-xs flex items-center gap-1">
                      <Upload className="w-3 h-3" />
                      On IPFS
                    </div>
                  )}
                </div>

                <Input
                  placeholder="NFT Title"
                  value={nftTitle}
                  onChange={(e) => setNftTitle(e.target.value)}
                  className="bg-background/50"
                />

                <Textarea
                  placeholder="NFT Description (optional)"
                  value={nftDescription}
                  onChange={(e) => setNftDescription(e.target.value)}
                  className="min-h-[80px] bg-background/50"
                />

                <Button
                  onClick={handleMint}
                  disabled={isUploading}
                  className="w-full bg-gradient-neon hover:opacity-90 transition-opacity"
                  size="lg"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Uploading to IPFS...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 mr-2" />
                      {ipfsUri ? 'Mint NFT' : 'Save to Collection'}
                    </>
                  )}
                </Button>
                {ipfsUri && (
                  <p className="text-xs text-center text-muted-foreground">
                    ✓ Stored on IPFS - Ready for blockchain minting
                  </p>
                )}
              </div>
            ) : (
              <div className="aspect-square rounded-lg border-2 border-dashed border-border/50 flex items-center justify-center bg-background/30">
                <div className="text-center p-8">
                  <ImagePlus className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
                  <p className="text-muted-foreground">
                    {isGenerating ? 'Generating your artwork...' : 'Your generated image will appear here'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Instructions */}
        <div className="glass rounded-2xl p-8 mt-8">
          <h3 className="text-xl font-bold mb-4">How It Works</h3>
          <ol className="space-y-3 text-muted-foreground">
            <li className="flex items-start gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary font-bold">
                1
              </span>
              <span>Write a creative prompt describing your desired artwork in detail</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary font-bold">
                2
              </span>
              <span>Click "Generate with AI" to create your unique image using advanced AI</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary font-bold">
                3
              </span>
              <span>Review your generated artwork and add a title and description</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary font-bold">
                4
              </span>
              <span>Click "Mint NFT" to add your creation to your personal collection</span>
            </li>
          </ol>
        </div>
      </div>
    </main>
  );
}
