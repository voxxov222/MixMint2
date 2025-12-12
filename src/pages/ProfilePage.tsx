import { useActiveAccount } from 'thirdweb/react';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { useNavigate } from 'react-router-dom';
import { useNFTStore } from '../stores/nftStore';
import { useUserStore } from '../stores/userStore';
import { 
  User, 
  Wallet, 
  Images, 
  TrendingUp, 
  Video,
  ExternalLink,
  Copy,
  ArrowLeft
} from 'lucide-react';
import { useToast } from '../hooks/use-toast';
import NFTCard from '../components/features/NFTCard';
import { useEffect, useState } from 'react';

export default function ProfilePage() {
  const activeAccount = useActiveAccount();
  const navigate = useNavigate();
  const { nfts } = useNFTStore();
  const { profile } = useUserStore();
  const { toast } = useToast();
  const [balance, setBalance] = useState<string>('0.00');

  useEffect(() => {
    // Fetch wallet balance
    if (activeAccount) {
      // This is a placeholder - implement actual balance fetching
      setBalance('0.00');
    }
  }, [activeAccount]);

  if (!activeAccount) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="glass-strong p-8 max-w-md text-center">
          <Wallet className="w-16 h-16 mx-auto mb-4 text-primary" />
          <h2 className="text-2xl font-bold mb-2 text-gradient">Connect Your Wallet</h2>
          <p className="text-muted-foreground mb-6">
            Connect your wallet to view your profile and NFT collection
          </p>
          <Button onClick={() => navigate('/')} className="bg-gradient-web3">
            Go to Home
          </Button>
        </Card>
      </div>
    );
  }

  const address = activeAccount.address;
  const shortAddress = `${address.slice(0, 6)}...${address.slice(-4)}`;
  const animatedNFTs = nfts.filter(nft => nft.videoUrl);
  const mintedNFTs = nfts.filter(nft => nft.transactionHash);

  const copyAddress = () => {
    navigator.clipboard.writeText(address);
    toast({
      title: 'Address Copied!',
      description: 'Wallet address copied to clipboard.',
    });
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <div className="container mx-auto px-4 py-8">
        <Button
          variant="ghost"
          onClick={() => navigate('/')}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Button>

        {/* Profile Header */}
        <div className="glass-strong rounded-2xl p-8 mb-8">
          <div className="flex flex-col md:flex-row items-center gap-6">
            {/* Avatar */}
            <div className="w-24 h-24 rounded-full bg-gradient-web3 flex items-center justify-center text-4xl font-bold">
              {address.slice(2, 4).toUpperCase()}
            </div>

            {/* Info */}
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-3xl font-bold text-gradient mb-2">
                {profile.ensName || 'Anonymous Creator'}
              </h1>
              <div className="flex items-center justify-center md:justify-start gap-2 mb-4">
                <code className="text-sm bg-secondary/50 px-3 py-1 rounded-lg">
                  {shortAddress}
                </code>
                <Button size="sm" variant="ghost" onClick={copyAddress}>
                  <Copy className="w-4 h-4" />
                </Button>
                <a
                  href={`https://polygonscan.com/address/${address}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline flex items-center gap-1"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>

              {/* Stats */}
              <div className="flex flex-wrap gap-4 justify-center md:justify-start">
                <div className="text-center">
                  <p className="text-2xl font-bold text-gradient">{nfts.length}</p>
                  <p className="text-sm text-muted-foreground">Total NFTs</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-gradient-neon">{animatedNFTs.length}</p>
                  <p className="text-sm text-muted-foreground">Animated</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-gradient-cyber">{mintedNFTs.length}</p>
                  <p className="text-sm text-muted-foreground">On-Chain</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Asset Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="glass p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center">
                <Wallet className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">MATIC Balance</p>
                <p className="text-xl font-bold">{balance}</p>
              </div>
            </div>
          </Card>

          <Card className="glass p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-green-500/20 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Portfolio Value</p>
                <p className="text-xl font-bold">--</p>
              </div>
            </div>
          </Card>

          <Card className="glass p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-purple-500/20 flex items-center justify-center">
                <Images className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Collections</p>
                <p className="text-xl font-bold">1</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Gallery Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gradient">My NFT Gallery</h2>
            <Button onClick={() => navigate('/gallery')} variant="outline">
              View All
            </Button>
          </div>

          {nfts.length === 0 ? (
            <Card className="glass-strong p-12 text-center">
              <Images className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-bold mb-2">No NFTs Yet</h3>
              <p className="text-muted-foreground mb-6">
                Start creating amazing NFTs with AI
              </p>
              <Button onClick={() => navigate('/generate')} className="bg-gradient-web3">
                Create Your First NFT
              </Button>
            </Card>
          ) : (
            <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">
              {nfts.slice(0, 8).map((nft) => (
                <NFTCard key={nft.id} nft={nft} />
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div>
          <h2 className="text-2xl font-bold text-gradient mb-6">Recent Activity</h2>
          <Card className="glass-strong p-6">
            {mintedNFTs.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No blockchain activity yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {mintedNFTs.slice(0, 5).map((nft) => (
                  <div
                    key={nft.id}
                    className="flex items-center gap-4 p-3 rounded-lg hover:bg-secondary/50 transition-colors"
                  >
                    <div className="w-12 h-12 rounded-lg overflow-hidden">
                      <img
                        src={nft.imageUrl}
                        alt={nft.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{nft.title}</p>
                      <p className="text-xs text-muted-foreground">
                        Minted on Polygon
                      </p>
                    </div>
                    {nft.transactionHash && (
                      <a
                        href={`https://polygonscan.com/tx/${nft.transactionHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline text-sm flex items-center gap-1"
                      >
                        View Tx <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
