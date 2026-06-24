import { create } from 'zustand';
import type { ModelConfig } from '@shared/types';
import { getItem, setItem } from '../services/storage';

const KEY = 'resume-matcher:modelConfigs';

function defaults(): ModelConfig[] {
  return [
    { id: 'default-deepseek', name: 'DeepSeek', apiEndpoint: 'https://api.deepseek.com', apiKey: '', modelName: 'deepseek-chat', isDefault: true },
    { id: 'default-kimi', name: 'Kimi', apiEndpoint: 'https://api.moonshot.cn/v1', apiKey: '', modelName: 'moonshot-v1-8k', isDefault: true },
    { id: 'default-minimax', name: 'MiniMax', apiEndpoint: 'https://api.minimax.chat/v1', apiKey: '', modelName: 'MiniMax-M1', isDefault: true },
  ];
}

interface ConfigState {
  modelConfigs: ModelConfig[];
  selectedModelIds: string[];
  loading: boolean;
  loadModelConfigs: () => void;
  toggleModel: (id: string) => void;
  saveModelConfig: (config: ModelConfig) => void;
  deleteModelConfig: (id: string) => boolean;
  getSelectedModels: () => ModelConfig[];
}

export const useConfigStore = create<ConfigState>((set, get) => ({
  modelConfigs: [],
  selectedModelIds: [],
  loading: false,

  loadModelConfigs: () => {
    set({ loading: true });
    set({ modelConfigs: getItem(KEY, defaults()), loading: false });
  },

  toggleModel: (id) => {
    const { selectedModelIds } = get();
    if (selectedModelIds.includes(id)) {
      set({ selectedModelIds: selectedModelIds.filter((m) => m !== id) });
    } else if (selectedModelIds.length < 3) {
      set({ selectedModelIds: [...selectedModelIds, id] });
    }
  },

  saveModelConfig: (config) => {
    const { modelConfigs, selectedModelIds } = get();
    const idx = modelConfigs.findIndex((c) => c.id === config.id);
    const next = idx >= 0 ? modelConfigs.map((c, i) => (i === idx ? config : c)) : [...modelConfigs, config];
    setItem(KEY, next);
    set({
      modelConfigs: next,
      selectedModelIds: config.apiKey ? selectedModelIds : selectedModelIds.filter((m) => m !== config.id),
    });
  },

  deleteModelConfig: (id) => {
    const { modelConfigs, selectedModelIds } = get();
    const next = modelConfigs.filter((c) => c.id !== id);
    setItem(KEY, next);
    set({ modelConfigs: next, selectedModelIds: selectedModelIds.filter((m) => m !== id) });
    return true;
  },

  getSelectedModels: () => {
    const { modelConfigs, selectedModelIds } = get();
    return modelConfigs.filter((c) => selectedModelIds.includes(c.id));
  },
}));
