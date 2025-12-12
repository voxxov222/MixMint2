export interface NFT {
  id: string;
  imageUrl: string; // base64 data URL for display
  ipfsUri?: string; // IPFS URI for blockchain
  videoUrl?: string; // Animated video URL
  title: string;
  description: string;
  createdAt: string;
  // Blockchain fields
  contractAddress?: string; // Smart contract address
  tokenId?: string; // Token ID on contract
  transactionHash?: string; // Mint transaction hash
  chainId?: number; // Blockchain ID (137 for Polygon)
}
