import { useState } from 'react';
import { Card } from '../ui/card';
import { NFT } from '../../types/nft';
import { MediaRenderer } from 'thirdweb/react';
import { thirdwebClient } from '../../lib/thirdweb';
import { Button } from '../ui/button';
import { Sparkles, Video } from 'lucide-react';
import NFTActionsDialog from './NFTActionsDialog';

interface NFTCardProps {
  nft: NFT;
}

export default function NFTCard({ nft }: NFTCardProps) {
  const [showActions, setShowActions] = useState(false);

  return (
    <>
      <Card className="glass-strong overflow-hidden group cursor-pointer transition-all hover:scale-105 border-0">
      <div className="aspect-square overflow-hidden bg-secondary/50 relative">
        {nft.videoUrl ? (
          <>
            <video
              src={nft.videoUrl}
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover transition-transform group-hover:scale-110"
            />
            <div className="absolute top-2 right-2 bg-green-500/90 text-white px-2 py-1 rounded-full text-xs flex items-center gap-1">
              <Video className="w-3 h-3" />
              Animated
            </div>
          </>
        ) : nft.ipfsUri ? (
          <MediaRenderer
            client={thirdwebClient}
            src={nft.ipfsUri}
            className="w-full h-full object-cover transition-transform group-hover:scale-110"
          />
        ) : (
          <img
            src={nft.imageUrl}
            alt={nft.title}
            className="w-full h-full object-cover transition-transform group-hover:scale-110"
          />
        )}
      </div>
      <div className="p-4">
        <h3 className="font-bold text-lg mb-1 text-gradient">{nft.title}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2">{nft.description}</p>
        <div className="mt-3 pt-3 border-t border-border/50 flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            Minted {new Date(nft.createdAt).toLocaleDateString()}
          </p>
          {nft.ipfsUri && (
            <span className="text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full">
              IPFS
            </span>
          )}
        </div>
        <Button
          onClick={() => setShowActions(true)}
          className="w-full mt-3 bg-gradient-neon hover:opacity-90 transition-opacity"
          size="sm"
        >
          <Sparkles className="w-4 h-4 mr-2" />
          Actions
        </Button>
      </div>
    </Card>

    <NFTActionsDialog
      nft={nft}
      open={showActions}
      onOpenChange={setShowActions}
    />
    </>
  );
}
