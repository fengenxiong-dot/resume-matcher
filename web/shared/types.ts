// 匹配度等级
export type MatchLevel = 'high' | 'medium' | 'low';

export type KeywordWeight = 'required' | 'bonus';

export interface Keyword {
  word: string;
  weight: KeywordWeight;
  experienceYears?: number;
}

export type EducationLevel = 'none' | 'college' | 'bachelor' | 'master' | 'phd';

export type SchoolTier = 'none' | '985' | '211' | 'double_first_class';

export interface Profile {
  id: string;
  name: string;
  content: string;
  isBuiltIn: boolean;
  createdAt: number;
  keywords?: Keyword[];
  minWorkYears?: number;
  educationLevel?: EducationLevel;
  schoolTierRequired?: SchoolTier;
}

export interface KeywordMatch {
  keyword: string;
  weight: KeywordWeight;
  found: boolean;
  context?: string;
  requiredYears?: number;
}

export interface SchoolTierResult {
  detectedSchool: string | null;
  tier: string | null;
  meetsRequirement: boolean | null;
}

export interface WorkYearsResult {
  estimated: number | null;
  meetsRequirement: boolean | null;
}

export interface RuleMatchResult {
  keywordMatches: KeywordMatch[];
  schoolTier: SchoolTierResult;
  workYears: WorkYearsResult;
  keywordHitRate: number;
}

export interface ModelConfig {
  id: string;
  name: string;
  apiEndpoint: string;
  apiKey: string;
  modelName: string;
  isDefault: boolean;
}

export interface ModelResult {
  modelId: string;
  modelName: string;
  matchLevel: MatchLevel;
  strengths: string[];
  weaknesses: string[];
  rawResponse: string;
}

export interface EvaluationRecord {
  id: string;
  profileId: string;
  profileName: string;
  resumeFileName: string;
  resumeContent: string;
  modelResults: ModelResult[];
  evaluatedAt: number;
}

export interface CandidateComparison {
  name: string;
  evaluations: Record<string, string>;
  overallMatch: MatchLevel;
}

export interface ComparisonResult {
  modelId: string;
  modelName: string;
  dimensions: string[];
  candidates: CandidateComparison[];
  rawResponse: string;
}
