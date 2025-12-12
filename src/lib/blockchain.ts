import { 
  createThirdwebClient, 
  getContract,
  prepareContractCall,
  sendTransaction,
  waitForReceipt
} from 'thirdweb';
import { defineChain } from 'thirdweb/chains';
import { upload } from 'thirdweb/storage';
import { NFT } from '../types/nft';

// Polygon Mainnet
export const polygon = defineChain({
  id: 137,
  name: 'Polygon',
  nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
  blockExplorers: [
    {
      name: 'PolygonScan',
      url: 'https://polygonscan.com',
      apiUrl: 'https://api.polygonscan.com/api',
    },
  ],
});

// Client ID from environment
const clientId = import.meta.env.VITE_THIRDWEB_CLIENT_ID || 'a7a4db6fe5d7f4b95d28f3db3c5edf8e';

export const thirdwebClient = createThirdwebClient({ 
  clientId 
});

// NFT Collection Contract (ERC-1155) on Polygon
// This is a pre-deployed contract - replace with your own contract address
const NFT_CONTRACT_ADDRESS = '0x1234567890123456789012345678901234567890'; // Replace with actual deployed contract

export const getNFTContract = () => {
  return getContract({
    client: thirdwebClient,
    address: NFT_CONTRACT_ADDRESS,
    chain: polygon,
  });
};

export interface MintResult {
  success: boolean;
  transactionHash?: string;
  tokenId?: string;
  error?: string;
}

/**
 * Mint NFT on-chain to Polygon
 */
export async function mintNFTOnChain(
  nft: NFT,
  walletAddress: string
): Promise<MintResult> {
  try {
    console.log('Starting on-chain minting process...');

    // 1. Upload metadata to IPFS if not already uploaded
    let metadataUri = nft.ipfsUri;
    
    if (!metadataUri) {
      console.log('Uploading to IPFS...');
      
      // Convert base64 image to file
      const base64Data = nft.imageUrl.split(',')[1];
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const imageBlob = new Blob([byteArray], { type: 'image/png' });
      const imageFile = new File([imageBlob], `${nft.id}.png`, { type: 'image/png' });

      // Upload image to IPFS
      const imageUri = await upload({
        client: thirdwebClient,
        files: [imageFile],
      });

      // Create metadata
      const metadata = {
        name: nft.title,
        description: nft.description,
        image: imageUri,
        ...(nft.videoUrl && { animation_url: nft.videoUrl }),
        attributes: [
          {
            trait_type: 'Created At',
            value: new Date(nft.createdAt).toLocaleDateString(),
          },
          {
            trait_type: 'Type',
            value: nft.videoUrl ? 'Animated' : 'Static',
          },
        ],
      };

      // Upload metadata to IPFS
      const metadataBlob = new Blob([JSON.stringify(metadata)], { type: 'application/json' });
      const metadataFile = new File([metadataBlob], 'metadata.json', { type: 'application/json' });
      
      metadataUri = await upload({
        client: thirdwebClient,
        files: [metadataFile],
      });

      console.log('IPFS upload complete:', metadataUri);
    }

    // 2. Prepare mint transaction
    // Note: This assumes you have an ERC-1155 contract deployed
    // You may need to deploy your own contract first
    const contract = getNFTContract();
    
    // For ERC-1155: mint(address to, uint256 tokenId, uint256 amount, bytes memory data)
    // Using simplified approach - you may need to adjust based on your contract
    
    console.log('Contract not yet deployed. Please deploy an ERC-1155 contract first.');
    
    // This is a placeholder - you'll need to:
    // 1. Deploy an ERC-1155 or ERC-721 contract
    // 2. Update NFT_CONTRACT_ADDRESS above
    // 3. Uncomment and adjust the minting code below
    
    /*
    const transaction = prepareContractCall({
      contract,
      method: 'function mint(address to, uint256 tokenId, uint256 amount, bytes memory data)',
      params: [walletAddress, BigInt(nft.id), BigInt(1), '0x'],
    });

    const { transactionHash } = await sendTransaction({
      transaction,
      account: walletAddress, // User's connected wallet
    });

    // Wait for confirmation
    await waitForReceipt({
      client: thirdwebClient,
      chain: polygon,
      transactionHash,
    });

    console.log('NFT minted successfully!', transactionHash);

    return {
      success: true,
      transactionHash,
      tokenId: nft.id,
    };
    */

    // Temporary success response for demo
    return {
      success: false,
      error: 'Contract not deployed. Please deploy an ERC-1155 contract on Polygon first. See documentation for details.',
    };

  } catch (error: any) {
    console.error('Minting error:', error);
    return {
      success: false,
      error: error.message || 'Failed to mint NFT',
    };
  }
}

/**
 * Check if user owns an NFT on-chain
 */
export async function checkNFTOwnership(
  tokenId: string,
  walletAddress: string
): Promise<boolean> {
  try {
    // Implementation depends on your contract
    // This is a placeholder
    return false;
  } catch (error) {
    console.error('Ownership check error:', error);
    return false;
  }
}
