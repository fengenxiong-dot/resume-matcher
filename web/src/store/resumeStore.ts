import { create } from 'zustand';
import type { EvaluationRecord, ModelResult, RuleMatchResult } from '@shared/types';
import { getItem, setItem } from '../services/storage';

const KEY = 'resume-matcher:history';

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
  setResults: (r: ModelResult[]) => void;
  setRuleMatchResult: (r: RuleMatchResult | null) => void;
  clearResults: () => void;
  loadHistory: () => void;
  addHistory: (record: EvaluationRecord) => void;
  deleteHistory: (id: string) => void;
  clearAllHistory: () => void;
}

export const useResumeStore = create<ResumeState>((set) => ({
  resumeFilePath: null, resumeFileName: null, resumeContent: null,
  evaluating: false, results: [], ruleMatchResult: null,
  history: [], historyLoading: false,

  setResume: (filePath, fileName, content) =>
    set({ resumeFilePath: filePath, resumeFileName: fileName, resumeContent: content, results: [], ruleMatchResult: null }),

  clearResume: () =>
    set({ resumeFilePath: null, resumeFileName: null, resumeContent: null, results: [], ruleMatchResult: null }),

  setEvaluating: (v) => set({ evaluating: v }),
  setResults: (r) => set({ results: r }),
  setRuleMatchResult: (r) => set({ ruleMatchResult: r }),
  clearResults: () => set({ results: [] }),

  loadHistory: () => {
    set({ historyLoading: true });
    set({ history: getItem(KEY, []), historyLoading: false });
  },

  addHistory: (record) => {
    const history = getItem<EvaluationRecord[]>(KEY, []);
    history.unshift(record);
    if (history.length > 50) history.length = 50;
    setItem(KEY, history);
    set({ history });
  },

  deleteHistory: (id) => {
    const next = getItem<EvaluationRecord[]>(KEY, []).filter((r) => r.id !== id);
    setItem(KEY, next);
    set({ history: next });
  },

  clearAllHistory: () => { setItem(KEY, []); set({ history: [] }); },
}));
