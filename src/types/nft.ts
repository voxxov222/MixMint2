export interface NFT {
  id: string;
  imageUrl: string; // base64 data URL for display
  ipfsUri?: string; // IPFS URI for blockchain
  videoUrl?: string; // Animated video URL
  title: string;
  description: string;
  createdAt: string;
}
