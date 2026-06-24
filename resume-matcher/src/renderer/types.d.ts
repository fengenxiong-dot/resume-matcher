import type { Profile, ModelConfig, EvaluationRecord } from '../shared/types';

declare global {
  interface Window {
    electronAPI: {
      openFileDialog: () => Promise<string | null>;
      parseFile: (filePath: string) => Promise<{ success: boolean; text?: string; error?: string }>;
      getProfiles: () => Promise<Profile[]>;
      saveProfile: (profile: Profile) => Promise<boolean>;
      deleteProfile: (id: string) => Promise<boolean>;
      batchDeleteProfiles: (ids: string[]) => Promise<boolean>;
      getModelConfigs: () => Promise<ModelConfig[]>;
      saveModelConfig: (config: ModelConfig) => Promise<boolean>;
      deleteModelConfig: (id: string) => Promise<boolean>;
      getHistory: () => Promise<EvaluationRecord[]>;
      addHistory: (record: EvaluationRecord) => Promise<boolean>;
      deleteHistory: (id: string) => Promise<boolean>;
      clearHistory: () => Promise<boolean>;
    };
  }
}

export {};
