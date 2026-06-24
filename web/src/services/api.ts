import axios from 'axios';
import type { ModelConfig, ModelResult, MatchLevel, ComparisonResult, CandidateComparison, RuleMatchResult } from '@shared/types';

function buildUrl(endpoint: string): string {
  const base = endpoint.replace(/\/+$/, '');
  return base.endsWith('/chat/completions') ? base : `${base}/chat/completions`;
}

function extractError(err: any): string {
  const raw = err.response?.data?.error || err.message || '未知错误';
  if (typeof raw === 'string') return raw;
  return raw.message || JSON.stringify(raw);
}

/**
 * 直接调用 AI API（浏览器端，CORS 已验证通过）
 */
async function callModel(config: ModelConfig, prompt: string): Promise<ModelResult> {
  if (!config.apiKey) {
    return {
      modelId: config.id, modelName: config.name, matchLevel: 'low',
      strengths: [], weaknesses: [],
      rawResponse: `错误：模型 "${config.name}" 未配置 API Key，请先在设置中配置。`,
    };
  }

  try {
    const response = await axios.post(
      buildUrl(config.apiEndpoint),
      { model: config.modelName, messages: [{ role: 'user', content: prompt }], temperature: 0.3 },
      {
        headers: { Authorization: `Bearer ${config.apiKey}`, 'Content-Type': 'application/json' },
        timeout: 120000,
      },
    );

    const rawResponse = response.data.choices?.[0]?.message?.content || '';
    return parseModelResponse(config, rawResponse);
  } catch (err: any) {
    return {
      modelId: config.id, modelName: config.name, matchLevel: 'low',
      strengths: [], weaknesses: [],
      rawResponse: `调用失败：${extractError(err)}`,
    };
  }
}

function parseModelResponse(config: ModelConfig, content: string): ModelResult {
  const result: ModelResult = {
    modelId: config.id, modelName: config.name, matchLevel: 'medium',
    strengths: [], weaknesses: [], rawResponse: content,
  };

  const levelMatch = content.match(/匹配度等级[：:]\s*(高|中|低)/i);
  if (levelMatch) {
    const levelMap: Record<string, MatchLevel> = { '高': 'high', '中': 'medium', '低': 'low' };
    result.matchLevel = levelMap[levelMatch[1]] || 'medium';
  }

  const lines = content.split('\n');
  let currentSection: 'strengths' | 'weaknesses' | null = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (/^优势[：:]/.test(trimmed) || trimmed === '优势' || trimmed === '优势：') { currentSection = 'strengths'; continue; }
    if (/^不足[：:]/.test(trimmed) || trimmed === '不足' || trimmed === '不足：') { currentSection = 'weaknesses'; continue; }
    if (/^匹配度等级[：:]/.test(trimmed)) { currentSection = null; continue; }

    if (currentSection) {
      // 处理 "无" 标记
      if (/^无[。，]?$/.test(trimmed)) continue;
      if (trimmed.startsWith('-') || /^\d+[\.\)]\s*/.test(trimmed)) {
        const item = trimmed.replace(/^[-*\d]+[\.\)]*\s*/, '').trim();
        if (item) {
          if (currentSection === 'strengths') result.strengths.push(item);
          else result.weaknesses.push(item);
        }
      }
    }
  }

  return result;
}

export async function evaluateWithModels(
  profileContent: string, resumeContent: string, models: ModelConfig[],
  promptBuilder: (profile: string, resume: string, ruleResults?: RuleMatchResult) => string,
  ruleResults?: RuleMatchResult,
): Promise<ModelResult[]> {
  const prompt = promptBuilder(profileContent, resumeContent, ruleResults);
  return Promise.all(models.slice(0, 3).map((m) => callModel(m, prompt)));
}

function parseCompareResponse(modelId: string, modelName: string, content: string): ComparisonResult {
  const result: ComparisonResult = {
    modelId, modelName, dimensions: [], candidates: [], rawResponse: content,
  };

  if (content.startsWith('错误') || content.startsWith('调用失败')) return result;

  const lines = content.split('\n');

  let inDimensions = false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (/^步骤1|评估维度|提取.*维度/.test(trimmed)) { inDimensions = true; continue; }
    if (/^步骤2|候选人对比|对比分析|^---+/.test(trimmed)) { inDimensions = false; continue; }
    if (inDimensions) {
      const dimMatch = trimmed.match(/^(?:[-•*\d]+[\.\)]*\s*)(?:\*\*)?([^*]+?)(?:\*\*)?$/);
      if (dimMatch) {
        const dim = dimMatch[1].trim();
        if (dim && dim.length < 30 && !result.dimensions.includes(dim)) result.dimensions.push(dim);
      }
    }
  }

  const nameIndices: number[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (/^(?:姓名|候选人\w*|名字)[：:]\s*.+/.test(lines[i].trim())) nameIndices.push(i);
  }

  if (nameIndices.length > 0) {
    for (let ni = 0; ni < nameIndices.length; ni++) {
      const start = nameIndices[ni];
      const end = ni + 1 < nameIndices.length ? nameIndices[ni + 1] : lines.length;
      const nameMatch = lines[start].trim().match(/^(?:姓名|候选人\w*|名字)[：:]\s*(.+)/);
      const name = nameMatch ? nameMatch[1].replace(/\*+/g, '').trim() : `候选人${ni + 1}`;

      const candidate: CandidateComparison = { name, evaluations: {}, overallMatch: 'medium' };

      for (let j = start + 1; j < end; j++) {
        const t = lines[j].trim();
        if (/^-{3,}$/.test(t)) continue;
        const dimMatch = t.match(/^(?:[-•*\d]+[\.\)]*\s*)?(?:\*\*)?([^*：:]+?)(?:\*\*)?[：:]\s*(.+)/);
        if (dimMatch) {
          const dimName = dimMatch[1].replace(/\*+/g, '').trim();
          const dimValue = dimMatch[2].trim();
          if (/综合匹配度|匹配度等级|总评|综合评价/.test(dimName)) {
            const map: Record<string, MatchLevel> = { '高': 'high', '中': 'medium', '低': 'low' };
            candidate.overallMatch = map[dimValue] || 'medium';
          } else if (dimName.length < 30) {
            candidate.evaluations[dimName] = dimValue;
            if (!result.dimensions.includes(dimName)) result.dimensions.push(dimName);
          }
        }
      }
      result.candidates.push(candidate);
    }
    return result;
  }

  const sepIdx: number[] = [];
  for (let i = 0; i < lines.length; i++) { if (/^-{3,}$/.test(lines[i].trim())) sepIdx.push(i); }

  if (sepIdx.length >= 1) {
    for (let si = 0; si < sepIdx.length; si++) {
      const start = sepIdx[si] + 1;
      const end = si + 1 < sepIdx.length ? sepIdx[si + 1] : lines.length;
      let name = '';
      let evalStart = start;
      for (let j = start; j < Math.min(end, start + 5); j++) {
        const t = lines[j].trim();
        if (!t) continue;
        const nm = t.match(/^(?:###\s*)?(.{2,4})\s*$/);
        if (nm && !t.includes('：') && !t.includes(':')) { name = nm[1].replace(/\*+/g, '').trim(); evalStart = j + 1; break; }
      }
      if (!name) continue;

      const candidate: CandidateComparison = { name, evaluations: {}, overallMatch: 'medium' };
      for (let j = evalStart; j < end; j++) {
        const t = lines[j].trim();
        if (/^-{3,}$/.test(t)) continue;
        const dimMatch = t.match(/^(?:[-•*\d]+[\.\)]*\s*)?(?:\*\*)?([^*：:]+?)(?:\*\*)?[：:]\s*(.+)/);
        if (dimMatch) {
          const dimName = dimMatch[1].replace(/\*+/g, '').trim();
          const dimValue = dimMatch[2].trim();
          if (/综合匹配度|匹配度等级|总评|综合评价/.test(dimName)) {
            const map: Record<string, MatchLevel> = { '高': 'high', '中': 'medium', '低': 'low' };
            candidate.overallMatch = map[dimValue] || 'medium';
          } else if (dimName.length < 30) {
            candidate.evaluations[dimName] = dimValue;
            if (!result.dimensions.includes(dimName)) result.dimensions.push(dimName);
          }
        }
      }
      result.candidates.push(candidate);
    }
  }

  return result;
}

export async function evaluateCompare(
  profileContent: string,
  candidates: { name: string; content: string }[],
  models: ModelConfig[],
  promptBuilder: (profile: string, candidates: { name: string; content: string }[], ruleResults?: RuleMatchResult) => string,
  ruleResults?: RuleMatchResult,
): Promise<ComparisonResult[]> {
  const prompt = promptBuilder(profileContent, candidates, ruleResults);

  return Promise.all(models.slice(0, 3).map(async (model) => {
    if (!model.apiKey) {
      return { modelId: model.id, modelName: model.name, dimensions: [], candidates: [], rawResponse: `错误：模型 "${model.name}" 未配置 API Key。` } as ComparisonResult;
    }
    try {
      const response = await axios.post(
        buildUrl(model.apiEndpoint),
        { model: model.modelName, messages: [{ role: 'user', content: prompt }], temperature: 0.3 },
        {
          headers: { Authorization: `Bearer ${model.apiKey}`, 'Content-Type': 'application/json' },
          timeout: 180000,
        },
      );
      const rawResponse = response.data.choices?.[0]?.message?.content || '';
      return parseCompareResponse(model.id, model.name, rawResponse);
    } catch (err: any) {
      return { modelId: model.id, modelName: model.name, dimensions: [], candidates: [], rawResponse: `调用失败：${extractError(err)}` } as ComparisonResult;
    }
  }));
}
