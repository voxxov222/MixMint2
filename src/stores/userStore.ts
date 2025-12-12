import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UserProfile {
  address?: string;
  ensName?: string;
  avatar?: string;
  totalMinted: number;
  totalAnimated: number;
}

interface UserStore {
  profile: UserProfile;
  updateProfile: (updates: Partial<UserProfile>) => void;
  incrementMinted: () => void;
  incrementAnimated: () => void;
}

export const useUserStore = create<UserStore>()(
  persist(
    (set) => ({
      profile: {
        totalMinted: 0,
        totalAnimated: 0,
      },
      updateProfile: (updates) => set((state) => ({
        profile: { ...state.profile, ...updates },
      })),
      incrementMinted: () => set((state) => ({
        profile: { ...state.profile, totalMinted: state.profile.totalMinted + 1 },
      })),
      incrementAnimated: () => set((state) => ({
        profile: { ...state.profile, totalAnimated: state.profile.totalAnimated + 1 },
      })),
    }),
    {
      name: 'user-profile-storage',
    }
  )
);
