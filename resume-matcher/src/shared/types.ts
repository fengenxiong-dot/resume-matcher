// 匹配度等级
export type MatchLevel = 'high' | 'medium' | 'low';

// ===== 画像结构化字段 =====

// 关键词权重
export type KeywordWeight = 'required' | 'bonus';

// 结构化关键词定义
export interface Keyword {
  word: string;
  weight: KeywordWeight;
  experienceYears?: number;
}

// 学历层级
export type EducationLevel = 'none' | 'college' | 'bachelor' | 'master' | 'phd';

// 院校层级要求
export type SchoolTier = 'none' | '985' | '211' | 'double_first_class';

// 画像模板
export interface Profile {
  id: string;
  name: string;       // 角色名称，如"软件工程师"
  content: string;    // 画像文本内容
  isBuiltIn: boolean; // 是否内置角色
  createdAt: number;
  // 结构化筛选条件（可选，向后兼容）
  keywords?: Keyword[];
  minWorkYears?: number;
  educationLevel?: EducationLevel;
  schoolTierRequired?: SchoolTier;
}

// ===== 规则引擎结果 =====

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

// ===== 模型 & 评估 =====

// 模型配置
export interface ModelConfig {
  id: string;
  name: string;       // 显示名称，如"DeepSeek"
  apiEndpoint: string;// API 端点
  apiKey: string;      // API Key
  modelName: string;   // 模型名称参数，如 "deepseek-chat"
  isDefault: boolean;  // 是否预设
}

// 单模型评估结果
export interface ModelResult {
  modelId: string;
  modelName: string;
  matchLevel: MatchLevel;
  strengths: string[];
  weaknesses: string[];
  rawResponse: string;
}

// 评估记录
export interface EvaluationRecord {
  id: string;
  profileId: string;
  profileName: string;
  resumeFileName: string;
  resumeContent: string;
  modelResults: ModelResult[];
  evaluatedAt: number;
}

// 对比评估 - 单个候选人在各维度的评估
export interface CandidateComparison {
  name: string;
  evaluations: Record<string, string>; // 维度名 -> 评估文字
  overallMatch: MatchLevel;
}

// 对比评估 - 单个模型的完整输出
export interface ComparisonResult {
  modelId: string;
  modelName: string;
  dimensions: string[];             // 从画像中提取的评估维度
  candidates: CandidateComparison[];
  rawResponse: string;
}
