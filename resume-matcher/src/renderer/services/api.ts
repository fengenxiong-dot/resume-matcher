import axios from 'axios';
import type { ModelConfig, ModelResult, MatchLevel, ComparisonResult, CandidateComparison, RuleMatchResult } from '../../shared/types';

/**
 * 调用单个模型进行评估
 */
async function callModel(config: ModelConfig, prompt: string): Promise<ModelResult> {
  if (!config.apiKey) {
    return {
      modelId: config.id,
      modelName: config.name,
      matchLevel: 'low',
      strengths: [],
      weaknesses: [],
      rawResponse: `错误：模型 "${config.name}" 未配置 API Key，请先在设置中配置。`,
    };
  }

  try {
    // 智能构建 URL：去掉末尾斜杠，如果已含 /chat/completions 则不再拼接
    const base = config.apiEndpoint.replace(/\/+$/, '');
    const url = base.endsWith('/chat/completions') ? base : `${base}/chat/completions`;

    const response = await axios.post(url,
      {
        model: config.modelName,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3,
      },
      {
        headers: {
          Authorization: `Bearer ${config.apiKey}`,
          'Content-Type': 'application/json',
        },
        timeout: 120000,
      }
    );

    const rawResponse = response.data.choices?.[0]?.message?.content || '';
    return parseModelResponse(config, rawResponse);
  } catch (err: any) {
    const errMsg = err.response?.data?.error?.message || err.message || '未知错误';
    return {
      modelId: config.id,
      modelName: config.name,
      matchLevel: 'low',
      strengths: [],
      weaknesses: [],
      rawResponse: `调用失败：${errMsg}`,
    };
  }
}

/**
 * 解析模型返回的结构化结果
 */
function parseModelResponse(config: ModelConfig, content: string): ModelResult {
  const result: ModelResult = {
    modelId: config.id,
    modelName: config.name,
    matchLevel: 'medium',
    strengths: [],
    weaknesses: [],
    rawResponse: content,
  };

  // 解析匹配度等级
  const levelMatch = content.match(/匹配度等级[：:]\s*(高|中|低)/i);
  if (levelMatch) {
    const levelMap: Record<string, MatchLevel> = { '高': 'high', '中': 'medium', '低': 'low' };
    result.matchLevel = levelMap[levelMatch[1]] || 'medium';
  }

  // 解析优势和不足
  const lines = content.split('\n');
  let currentSection: 'strengths' | 'weaknesses' | null = null;

  // 寻找 "不足" 结束 "优势" 的区域
  for (const line of lines) {
    const trimmed = line.trim();

    if (/^优势[：:]/.test(trimmed) || trimmed === '优势' || trimmed === '优势：') {
      currentSection = 'strengths';
      continue;
    }
    if (/^不足[：:]/.test(trimmed) || trimmed === '不足' || trimmed === '不足：') {
      currentSection = 'weaknesses';
      continue;
    }
    // 如果遇到下一个匹配度或评估，停止解析
    if (/^匹配度等级[：:]/.test(trimmed)) {
      currentSection = null;
      continue;
    }

    if (currentSection && trimmed.startsWith('-')) {
      const item = trimmed.replace(/^-\s*/, '').trim();
      if (item) {
        if (currentSection === 'strengths') {
          result.strengths.push(item);
        } else {
          result.weaknesses.push(item);
        }
      }
    }
    // 也支持编号格式
    if (currentSection && /^\d+[\.\)]\s*/.test(trimmed)) {
      const item = trimmed.replace(/^\d+[\.\)]\s*/, '').trim();
      if (item) {
        if (currentSection === 'strengths') {
          result.strengths.push(item);
        } else {
          result.weaknesses.push(item);
        }
      }
    }
  }

  return result;
}

/**
 * 并发调用多个模型
 */
export async function evaluateWithModels(
  profileContent: string,
  resumeContent: string,
  models: ModelConfig[],
  promptBuilder: (profile: string, resume: string, ruleResults?: RuleMatchResult) => string,
  ruleResults?: RuleMatchResult,
): Promise<ModelResult[]> {
  const prompt = promptBuilder(profileContent, resumeContent, ruleResults);
  const selectedModels = models.slice(0, 3);

  const results = await Promise.all(
    selectedModels.map((model) => callModel(model, prompt))
  );

  return results;
}

/**
 * 解析对比评估的返回内容（多格式兼容）
 */
function parseCompareResponse(modelId: string, modelName: string, content: string): ComparisonResult {
  const result: ComparisonResult = {
    modelId,
    modelName,
    dimensions: [],
    candidates: [],
    rawResponse: content,
  };

  if (content.startsWith('错误') || content.startsWith('调用失败')) {
    return result;
  }

  const lines = content.split('\n');

  // ====== 提取维度 ======
  let inDimensions = false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (/^步骤1|评估维度|提取.*维度/.test(trimmed)) {
      inDimensions = true;
      continue;
    }
    if (/^步骤2|候选人对比|对比分析|^---+/.test(trimmed)) {
      inDimensions = false;
      continue;
    }
    if (inDimensions) {
      // 支持: - 维度名 或 1. 维度名 或 **维度名**
      const dimMatch = trimmed.match(/^(?:[-•*\d]+[\.\)]*\s*)(?:\*\*)?([^*]+?)(?:\*\*)?$/);
      if (dimMatch) {
        const dim = dimMatch[1].trim();
        if (dim && dim.length < 30 && !result.dimensions.includes(dim)) {
          result.dimensions.push(dim);
        }
      }
    }
  }

  // ====== 解析候选人（多策略） ======

  // 策略1：按 "姓名：" 分块
  const nameIndices: number[] = [];
  for (let i = 0; i < lines.length; i++) {
    const t = lines[i].trim();
    // 支持: 姓名：xxx  /  姓名: xxx  /  **姓名**：xxx  /  候选人1：xxx
    if (/^(?:姓名|候选人\w*|名字)[：:]\s*.+/.test(t)) {
      nameIndices.push(i);
    }
  }

  if (nameIndices.length > 0) {
    for (let ni = 0; ni < nameIndices.length; ni++) {
      const start = nameIndices[ni];
      const end = ni + 1 < nameIndices.length ? nameIndices[ni + 1] : lines.length;

      const nameLine = lines[start].trim();
      const nameMatch = nameLine.match(/^(?:姓名|候选人\w*|名字)[：:]\s*(.+)/);
      const name = nameMatch ? nameMatch[1].replace(/\*+/g, '').trim() : `候选人${ni + 1}`;

      const candidate: CandidateComparison = {
        name,
        evaluations: {},
        overallMatch: 'medium',
      };

      // 解析该候选人的维度评估
      for (let j = start + 1; j < end; j++) {
        const t = lines[j].trim();

        // 检测分隔符，跳过
        if (/^-{3,}$/.test(t)) continue;

        // 支持: - 维度：值  /  * 维度：值  /  1. 维度：值  /  **维度**：值
        const dimMatch = t.match(/^(?:[-•*\d]+[\.\)]*\s*)?(?:\*\*)?([^*：:]+?)(?:\*\*)?[：:]\s*(.+)/);
        if (dimMatch) {
          const dimName = dimMatch[1].replace(/\*+/g, '').trim();
          const dimValue = dimMatch[2].trim();

          if (/综合匹配度|匹配度等级|总评|综合评价/.test(dimName)) {
            const levelMap: Record<string, MatchLevel> = { '高': 'high', '中': 'medium', '低': 'low' };
            candidate.overallMatch = levelMap[dimValue] || 'medium';
          } else if (dimName.length < 30) {
            candidate.evaluations[dimName] = dimValue;
            if (!result.dimensions.includes(dimName)) {
              result.dimensions.push(dimName);
            }
          }
        }
      }

      result.candidates.push(candidate);
    }
    return result;
  }

  // 策略2：按 "###" 标题或 "---" 分隔符分块
  const separatorIndices: number[] = [];
  for (let i = 0; i < lines.length; i++) {
    const t = lines[i].trim();
    if (/^-{3,}$/.test(t)) {
      separatorIndices.push(i);
    }
  }

  // 如果有 --- 分隔符，尝试在每个 --- 之后找姓名
  if (separatorIndices.length >= 1) {
    // 第一个 --- 之前可能是维度列表，跳过
    for (let si = 0; si < separatorIndices.length; si++) {
      const start = separatorIndices[si] + 1;
      const end = si + 1 < separatorIndices.length ? separatorIndices[si + 1] : lines.length;

      // 在块内找姓名行
      let name = '';
      let evalStart = start;
      for (let j = start; j < Math.min(end, start + 5); j++) {
        const t = lines[j].trim();
        if (!t) continue;
        // 尝试匹配姓名行
        const nm = t.match(/^(?:###\s*)?(.{2,4})\s*$/);
        if (nm && !t.includes('：') && !t.includes(':')) {
          name = nm[1].replace(/\*+/g, '').trim();
          evalStart = j + 1;
          break;
        }
      }
      if (!name) continue;

      const candidate: CandidateComparison = {
        name,
        evaluations: {},
        overallMatch: 'medium',
      };

      for (let j = evalStart; j < end; j++) {
        const t = lines[j].trim();
        if (/^-{3,}$/.test(t)) continue;

        const dimMatch = t.match(/^(?:[-•*\d]+[\.\)]*\s*)?(?:\*\*)?([^*：:]+?)(?:\*\*)?[：:]\s*(.+)/);
        if (dimMatch) {
          const dimName = dimMatch[1].replace(/\*+/g, '').trim();
          const dimValue = dimMatch[2].trim();
          if (/综合匹配度|匹配度等级|总评|综合评价/.test(dimName)) {
            const levelMap: Record<string, MatchLevel> = { '高': 'high', '中': 'medium', '低': 'low' };
            candidate.overallMatch = levelMap[dimValue] || 'medium';
          } else if (dimName.length < 30) {
            candidate.evaluations[dimName] = dimValue;
            if (!result.dimensions.includes(dimName)) {
              result.dimensions.push(dimName);
            }
          }
        }
      }
      result.candidates.push(candidate);
    }
  }

  return result;
}

/**
 * 并发调用多个模型进行对比评估
 */
export async function evaluateCompare(
  profileContent: string,
  candidates: { name: string; content: string }[],
  models: ModelConfig[],
  promptBuilder: (profile: string, candidates: { name: string; content: string }[], ruleResults?: RuleMatchResult) => string,
  ruleResults?: RuleMatchResult,
): Promise<ComparisonResult[]> {
  const prompt = promptBuilder(profileContent, candidates, ruleResults);
  const selectedModels = models.slice(0, 3);

  const results = await Promise.all(
    selectedModels.map(async (model) => {
      if (!model.apiKey) {
        return {
          modelId: model.id,
          modelName: model.name,
          dimensions: [],
          candidates: [],
          rawResponse: `错误：模型 "${model.name}" 未配置 API Key。`,
        } as ComparisonResult;
      }

      try {
        const base = model.apiEndpoint.replace(/\/+$/, '');
        const url = base.endsWith('/chat/completions') ? base : `${base}/chat/completions`;

        const response = await axios.post(
          url,
          {
            model: model.modelName,
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.3,
          },
          {
            headers: {
              Authorization: `Bearer ${model.apiKey}`,
              'Content-Type': 'application/json',
            },
            timeout: 180000,
          }
        );

        const rawResponse = response.data.choices?.[0]?.message?.content || '';
        return parseCompareResponse(model.id, model.name, rawResponse);
      } catch (err: any) {
        const errMsg = err.response?.data?.error?.message || err.message || '未知错误';
        return {
          modelId: model.id,
          modelName: model.name,
          dimensions: [],
          candidates: [],
          rawResponse: `调用失败：${errMsg}`,
        } as ComparisonResult;
      }
    })
  );

  return results;
}
