import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { NFT } from '../types/nft';

interface NFTStore {
  nfts: NFT[];
  addNFT: (nft: NFT) => void;
  removeNFT: (id: string) => void;
  updateNFT: (id: string, updates: Partial<NFT>) => void;
}

export const useNFTStore = create<NFTStore>()(
  persist(
    (set) => ({
      nfts: [],
      addNFT: (nft) => set((state) => ({ nfts: [nft, ...state.nfts] })),
      removeNFT: (id) => set((state) => ({ nfts: state.nfts.filter((n) => n.id !== id) })),
      updateNFT: (id, updates) => set((state) => ({
        nfts: state.nfts.map((n) => (n.id === id ? { ...n, ...updates } : n)),
      })),
    }),
    {
      name: 'nft-storage',
    }
  )
);
