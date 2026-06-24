import { create } from 'zustand';
import type { Profile } from '../../shared/types';

interface ProfileState {
  profiles: Profile[];
  selectedProfile: Profile | null;
  loading: boolean;

  loadProfiles: () => Promise<void>;
  selectProfile: (profile: Profile | null) => void;
  saveProfile: (profile: Profile) => Promise<void>;
  deleteProfile: (id: string) => Promise<boolean>;
  batchDeleteProfiles: (ids: string[]) => Promise<boolean>;
}

export const useProfileStore = create<ProfileState>((set, get) => ({
  profiles: [],
  selectedProfile: null,
  loading: false,

  loadProfiles: async () => {
    set({ loading: true });
    const profiles = await window.electronAPI.getProfiles();
    set({ profiles, loading: false });
  },

  selectProfile: (profile) => {
    set({ selectedProfile: profile });
  },

  saveProfile: async (profile) => {
    await window.electronAPI.saveProfile(profile);
    await get().loadProfiles();
    set({ selectedProfile: profile });
  },

  deleteProfile: async (id) => {
    const ok = await window.electronAPI.deleteProfile(id);
    if (ok) {
      const { selectedProfile } = get();
      if (selectedProfile?.id === id) {
        set({ selectedProfile: null });
      }
      await get().loadProfiles();
    }
    return ok;
  },

  batchDeleteProfiles: async (ids) => {
    const ok = await window.electronAPI.batchDeleteProfiles(ids);
    if (ok) {
      const { selectedProfile } = get();
      if (selectedProfile && ids.includes(selectedProfile.id)) {
        set({ selectedProfile: null });
      }
      await get().loadProfiles();
    }
    return ok;
  },
}));
