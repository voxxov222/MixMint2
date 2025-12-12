import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { NFT } from '../../types/nft';
import { Loader2, Coins, ExternalLink, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useToast } from '../../hooks/use-toast';
import { mintNFTOnChain } from '../../lib/blockchain';
import { useActiveAccount } from 'thirdweb/react';
import { useNFTStore } from '../../stores/nftStore';

interface MintDialogProps {
  nft: NFT;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function MintDialog({ nft, open, onOpenChange }: MintDialogProps) {
  const [isMinting, setIsMinting] = useState(false);
  const [mintResult, setMintResult] = useState<{ success: boolean; txHash?: string; error?: string } | null>(null);
  const { toast } = useToast();
  const activeAccount = useActiveAccount();
  const { updateNFT } = useNFTStore();

  const handleMint = async () => {
    if (!activeAccount) {
      toast({
        title: 'Wallet Not Connected',
        description: 'Please connect your wallet to mint NFTs on-chain.',
        variant: 'destructive',
      });
      return;
    }

    setIsMinting(true);
    setMintResult(null);

    try {
      const result = await mintNFTOnChain(nft, activeAccount.address);

      if (result.success && result.transactionHash) {
        // Update NFT with blockchain info
        updateNFT(nft.id, {
          contractAddress: '0x1234567890123456789012345678901234567890', // Your contract
          tokenId: result.tokenId,
          transactionHash: result.transactionHash,
          chainId: 137, // Polygon
        });

        setMintResult({
          success: true,
          txHash: result.transactionHash,
        });

        toast({
          title: 'NFT Minted Successfully! 🎉',
          description: 'Your NFT is now on the Polygon blockchain.',
        });
      } else {
        setMintResult({
          success: false,
          error: result.error || 'Minting failed',
        });

        toast({
          title: 'Minting Failed',
          description: result.error || 'Failed to mint NFT on-chain.',
          variant: 'destructive',
        });
      }
    } catch (error: any) {
      console.error('Mint error:', error);
      setMintResult({
        success: false,
        error: error.message,
      });

      toast({
        title: 'Minting Error',
        description: error.message || 'An unexpected error occurred.',
        variant: 'destructive',
      });
    } finally {
      setIsMinting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] glass-strong">
        <DialogHeader>
          <DialogTitle className="text-2xl text-gradient flex items-center gap-2">
            <Coins className="w-6 h-6" />
            Mint on Polygon
          </DialogTitle>
          <DialogDescription>
            Mint your NFT on the Polygon blockchain for permanent ownership
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* NFT Preview */}
          <div className="rounded-lg overflow-hidden border-2 border-primary/20">
            {nft.videoUrl ? (
              <video
                src={nft.videoUrl}
                controls
                loop
                muted
                className="w-full aspect-square object-cover"
              />
            ) : (
              <img
                src={nft.imageUrl}
                alt={nft.title}
                className="w-full aspect-square object-cover"
              />
            )}
          </div>

          {/* NFT Info */}
          <div className="space-y-2">
            <div>
              <Label className="text-muted-foreground">NFT Name</Label>
              <Input value={nft.title} disabled className="bg-secondary/50" />
            </div>
            <div>
              <Label className="text-muted-foreground">Network</Label>
              <Input value="Polygon (MATIC)" disabled className="bg-secondary/50" />
            </div>
            <div>
              <Label className="text-muted-foreground">Token Standard</Label>
              <Input value="ERC-1155" disabled className="bg-secondary/50" />
            </div>
          </div>

          {/* Wallet Info */}
          {activeAccount && (
            <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
              <p className="text-xs text-muted-foreground mb-1">Minting to wallet:</p>
              <p className="text-sm font-mono">
                {activeAccount.address.slice(0, 6)}...{activeAccount.address.slice(-4)}
              </p>
            </div>
          )}

          {/* Setup Notice */}
          <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/20 flex gap-3">
            <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm space-y-1">
              <p className="font-medium text-amber-400">Contract Setup Required</p>
              <p className="text-muted-foreground text-xs">
                You need to deploy an ERC-1155 contract on Polygon first. Update the contract address in 
                <code className="mx-1 px-1 py-0.5 bg-black/30 rounded">src/lib/blockchain.ts</code>
              </p>
            </div>
          </div>

          {/* Mint Result */}
          {mintResult && (
            <div className={`p-4 rounded-lg border flex gap-3 ${
              mintResult.success 
                ? 'bg-green-500/10 border-green-500/20' 
                : 'bg-red-500/10 border-red-500/20'
            }`}>
              {mintResult.success ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-green-400 mb-1">Successfully Minted!</p>
                    {mintResult.txHash && (
                      <a
                        href={`https://polygonscan.com/tx/${mintResult.txHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-primary hover:underline flex items-center gap-1"
                      >
                        View on PolygonScan <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-red-400 mb-1">Minting Failed</p>
                    <p className="text-xs text-muted-foreground">{mintResult.error}</p>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Mint Button */}
          <Button
            onClick={handleMint}
            disabled={isMinting || !activeAccount}
            className="w-full bg-gradient-web3 hover:opacity-90 transition-opacity"
            size="lg"
          >
            {isMinting ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Minting to Polygon...
              </>
            ) : !activeAccount ? (
              'Connect Wallet First'
            ) : (
              <>
                <Coins className="w-5 h-5 mr-2" />
                Mint NFT on Polygon
              </>
            )}
          </Button>

          <p className="text-xs text-muted-foreground text-center">
            Gas fees will be paid in MATIC. Make sure you have enough MATIC in your wallet.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
