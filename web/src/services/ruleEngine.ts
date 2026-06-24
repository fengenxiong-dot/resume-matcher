import type { Profile, Keyword, KeywordMatch, RuleMatchResult, WorkYearsResult } from '../../shared/types';
import { lookupSchool, checkTierRequirement } from './schoolTiers';

/**
 * 规则引擎：根据画像的结构化字段，从简历文本中提取匹配信息
 * 纯函数，无副作用
 */
export function evaluateRules(
  profile: Profile,
  resumeText: string,
): RuleMatchResult {
  const keywordMatches = matchKeywords(profile.keywords, resumeText);
  const foundCount = keywordMatches.filter((k) => k.found).length;
  const total = keywordMatches.length;
  const keywordHitRate = total > 0 ? foundCount / total : 1;

  const schoolInfo = lookupSchool(resumeText);
  const detectedTier = schoolInfo?.tier ?? null;

  const schoolTier = {
    detectedSchool: schoolInfo?.name ?? null,
    tier: detectedTier,
    meetsRequirement: checkTierRequirement(detectedTier, profile.schoolTierRequired),
  };

  const estimated = estimateWorkYears(resumeText);
  const workYears: WorkYearsResult = {
    estimated,
    meetsRequirement:
      profile.minWorkYears != null
        ? estimated != null && estimated >= profile.minWorkYears
        : null,
  };

  return { keywordMatches, schoolTier, workYears, keywordHitRate };
}

/**
 * 对简历文本进行关键词匹配，返回每个关键词的命中情况
 */
function matchKeywords(
  keywords: Keyword[] | undefined,
  resumeText: string,
): KeywordMatch[] {
  if (!keywords || keywords.length === 0) return [];

  const cleanText = resumeText.toLowerCase();

  return keywords.map((kw) => {
    const escaped = kw.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    const match = cleanText.match(regex);

    if (!match || match.index == null) {
      return {
        keyword: kw.word,
        weight: kw.weight,
        found: false,
        requiredYears: kw.experienceYears,
      };
    }

    // 提取匹配位置前后各 30 字的上下文
    const start = Math.max(0, match.index - 30);
    const end = Math.min(resumeText.length, match.index + kw.word.length + 30);
    let context = resumeText.slice(start, end).replace(/\s+/g, ' ').trim();
    if (start > 0) context = '…' + context;
    if (end < resumeText.length) context = context + '…';

    return {
      keyword: kw.word,
      weight: kw.weight,
      found: true,
      context,
      requiredYears: kw.experienceYears,
    };
  });
}

/**
 * 从简历文本中估算总工作年限
 * 支持中文简历常见格式：YYYY.MM - YYYY.MM / YYYY年M月 / YYYY-MM / 至今 / present
 */
function estimateWorkYears(text: string): number | null {
  if (!text) return null;

  // 解析由年+月组成的日期对象
  interface YM { year: number; month: number }

  const nowYM: YM = (() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() + 1 };
  })();

  /**
   * 从字符串匹配 "YYYY年M月" 或 "YYYY.MM" 或 "YYYY-MM" 或 "YYYY/MM" 或 纯年份 "YYYY"
   */
  function matchDate(str: string, isEnd: boolean): YM | null {
    // 至今 / present / 现在
    if (isEnd && /至今|present|现在|now/i.test(str)) return nowYM;

    // YYYY年M月
    let m = str.match(/^(\d{4})\s*年\s*(\d{1,2})\s*月?$/);
    if (m) {
      const month = parseInt(m[2], 10);
      if (month < 1 || month > 12) return null;
      return { year: parseInt(m[1], 10), month };
    }

    // YYYY.MM 或 YYYY.M
    m = str.match(/^(\d{4})\.(\d{1,2})$/);
    if (m) {
      const month = parseInt(m[2], 10);
      if (month < 1 || month > 12) return null;
      return { year: parseInt(m[1], 10), month };
    }

    // YYYY-MM 或 YYYY/MM
    m = str.match(/^(\d{4})[-\/](\d{1,2})$/);
    if (m) {
      const month = parseInt(m[2], 10);
      if (month < 1 || month > 12) return null;
      return { year: parseInt(m[1], 10), month };
    }

    // 纯年份 YYYY
    m = str.match(/^(\d{4})$/);
    if (m) {
      const year = parseInt(m[1], 10);
      if (year < 1990 || year > 2030) return null;
      return { year, month: isEnd ? 12 : 1 };
    }

    return null;
  }

  // 按行解析，每行尝试匹配一段工作经历的时间范围
  const lines = text.split('\n');
  const ranges: { start: YM; end: YM }[] = [];

  // 日期范围正则：匹配 "yyyy年m月 - yyyy年m月" / "yyyy.mm - yyyy.mm" / "yyyy.mm-至今" 等
  const rangeRegex = /(\d{4}\s*年\s*\d{1,2}\s*月?|\d{4}\.\d{1,2}|\d{4}[-\/]\d{1,2}|\d{4})\s*[-—至到~]+\s*(至今|present|现在|now|\d{4}\s*年\s*\d{1,2}\s*月?|\d{4}\.\d{1,2}|\d{4}[-\/]\d{1,2}|\d{4})/g;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // 跳过不相关的行：没有时间范围的行
    if (!/\d{4}/.test(trimmed)) continue;

    // 重置 lastIndex
    rangeRegex.lastIndex = 0;

    let match: RegExpExecArray | null;
    while ((match = rangeRegex.exec(trimmed)) !== null) {
      const startStr = match[1];
      const endStr = match[2];

      const start = matchDate(startStr.trim(), false);
      const end = matchDate(endStr.trim(), true);

      if (!start || !end) continue;
      if (start.year < 1990 || start.year > 2030) continue;
      if (end.year < 1990 && end !== nowYM) continue;

      const months = (end.year - start.year) * 12 + (end.month - start.month);
      if (months >= 0 && months < 600) {
        ranges.push({ start, end });
      }
    }
  }

  if (ranges.length === 0) {
    // 回退：显式声明 X年工作经验
    const explicit = text.match(/(\d+)\s*年\s*(以上)?\s*(的)?\s*(工作|相关)?\s*(经验|经历|年限)/);
    if (explicit) {
      return parseInt(explicit[1], 10);
    }
    return null;
  }

  // 合并重叠的时间段
  ranges.sort((a, b) => a.start.year * 12 + a.start.month - (b.start.year * 12 + b.start.month));

  const merged: { start: YM; end: YM }[] = [];
  for (const r of ranges) {
    if (merged.length === 0) {
      merged.push({ ...r });
      continue;
    }

    const last = merged[merged.length - 1];
    const lastEndMonths = last.end.year * 12 + last.end.month;
    const rStartMonths = r.start.year * 12 + r.start.month;

    if (rStartMonths <= lastEndMonths + 1) {
      // 重叠或相邻（允许一个月间隙），合并
      const rEndMonths = r.end.year * 12 + r.end.month;
      if (rEndMonths > lastEndMonths) {
        last.end = { ...r.end };
      }
    } else {
      merged.push({ ...r });
    }
  }

  // 计算总月数
  let totalMonths = 0;
  for (const r of merged) {
    totalMonths += (r.end.year - r.start.year) * 12 + (r.end.month - r.start.month);
  }

  if (totalMonths <= 0) return null;

  return Math.round((totalMonths / 12) * 10) / 10;
}
