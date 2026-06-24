import { create } from 'zustand';
import type { ModelConfig } from '../../shared/types';

interface ConfigState {
  modelConfigs: ModelConfig[];
  selectedModelIds: string[];
  loading: boolean;

  loadModelConfigs: () => Promise<void>;
  toggleModel: (id: string) => void;
  saveModelConfig: (config: ModelConfig) => Promise<void>;
  deleteModelConfig: (id: string) => Promise<boolean>;
  getSelectedModels: () => ModelConfig[];
}

export const useConfigStore = create<ConfigState>((set, get) => ({
  modelConfigs: [],
  selectedModelIds: [],
  loading: false,

  loadModelConfigs: async () => {
    set({ loading: true });
    const configs = await window.electronAPI.getModelConfigs();
    set({ modelConfigs: configs, loading: false });
  },

  toggleModel: (id) => {
    const { selectedModelIds } = get();
    if (selectedModelIds.includes(id)) {
      set({ selectedModelIds: selectedModelIds.filter((mid) => mid !== id) });
    } else {
      if (selectedModelIds.length >= 3) return; // 最多3个
      set({ selectedModelIds: [...selectedModelIds, id] });
    }
  },

  saveModelConfig: async (config) => {
    await window.electronAPI.saveModelConfig(config);
    await get().loadModelConfigs();
  },

  deleteModelConfig: async (id) => {
    const ok = await window.electronAPI.deleteModelConfig(id);
    if (ok) {
      const { selectedModelIds } = get();
      set({ selectedModelIds: selectedModelIds.filter((mid) => mid !== id) });
      await get().loadModelConfigs();
    }
    return ok;
  },

  getSelectedModels: () => {
    const { modelConfigs, selectedModelIds } = get();
    return modelConfigs.filter((c) => selectedModelIds.includes(c.id));
  },
}));
