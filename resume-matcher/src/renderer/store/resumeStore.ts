import { create } from 'zustand';
import type { EvaluationRecord, ModelResult, RuleMatchResult } from '../../shared/types';

interface ResumeState {
  resumeFilePath: string | null;
  resumeFileName: string | null;
  resumeContent: string | null;
  evaluating: boolean;
  results: ModelResult[];
  ruleMatchResult: RuleMatchResult | null;
  history: EvaluationRecord[];
  historyLoading: boolean;

  setResume: (filePath: string, fileName: string, content: string) => void;
  clearResume: () => void;
  setEvaluating: (v: boolean) => void;
  setResults: (results: ModelResult[]) => void;
  setRuleMatchResult: (result: RuleMatchResult | null) => void;
  clearResults: () => void;
  loadHistory: () => Promise<void>;
  addHistory: (record: EvaluationRecord) => Promise<void>;
  deleteHistory: (id: string) => Promise<void>;
  clearAllHistory: () => Promise<void>;
}

export const useResumeStore = create<ResumeState>((set) => ({
  resumeFilePath: null,
  resumeFileName: null,
  resumeContent: null,
  evaluating: false,
  results: [],
  ruleMatchResult: null,
  history: [],
  historyLoading: false,

  setResume: (filePath, fileName, content) => {
    set({ resumeFilePath: filePath, resumeFileName: fileName, resumeContent: content, results: [], ruleMatchResult: null });
  },

  clearResume: () => {
    set({
      resumeFilePath: null,
      resumeFileName: null,
      resumeContent: null,
      results: [],
      ruleMatchResult: null,
    });
  },

  setEvaluating: (v) => set({ evaluating: v }),

  setResults: (results) => set({ results }),

  setRuleMatchResult: (ruleMatchResult) => set({ ruleMatchResult }),

  clearResults: () => set({ results: [] }),

  loadHistory: async () => {
    set({ historyLoading: true });
    const history = await window.electronAPI.getHistory();
    set({ history, historyLoading: false });
  },

  addHistory: async (record) => {
    await window.electronAPI.addHistory(record);
  },

  deleteHistory: async (id) => {
    await window.electronAPI.deleteHistory(id);
    const history = await window.electronAPI.getHistory();
    set({ history });
  },

  clearAllHistory: async () => {
    await window.electronAPI.clearHistory();
    set({ history: [] });
  },
}));
