import { useNFTStore } from '../stores/nftStore';
import NFTCard from '../components/features/NFTCard';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Plus } from 'lucide-react';

export default function GalleryPage() {
  const { nfts } = useNFTStore();

  return (
    <main className="container mx-auto px-4 py-12">
      <div className="text-center mb-12 animate-slide-up">
        <h1 className="text-5xl font-bold mb-4">
          Your <span className="text-gradient">NFT Collection</span>
        </h1>
        <p className="text-lg text-muted-foreground">
          {nfts.length === 0
            ? 'Start creating your unique digital art collection'
            : `${nfts.length} ${nfts.length === 1 ? 'artwork' : 'artworks'} in your collection`}
        </p>
      </div>

      {nfts.length === 0 ? (
        <div className="glass-strong rounded-2xl p-16 text-center max-w-2xl mx-auto">
          <div className="w-20 h-20 bg-gradient-web3 rounded-full flex items-center justify-center mx-auto mb-6">
            <Plus className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-2xl font-bold mb-4">No NFTs Yet</h2>
          <p className="text-muted-foreground mb-8">
            Start your creative journey by generating your first AI-powered NFT
          </p>
          <Link to="/generate">
            <Button size="lg" className="bg-gradient-web3 hover:opacity-90 transition-opacity">
              Create Your First NFT
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {nfts.map((nft) => (
            <NFTCard key={nft.id} nft={nft} />
          ))}
        </div>
      )}
    </main>
  );
}
