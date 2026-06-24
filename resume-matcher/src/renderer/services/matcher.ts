import type { RuleMatchResult } from '../../shared/types';

/**
 * 构建匹配评估的 Prompt
 */
export function buildPrompt(profileContent: string, resumeContent: string, ruleResults?: RuleMatchResult): string {
  const ruleSection = buildRuleSection(ruleResults);

  return `你是一位专业的招聘顾问。请根据以下岗位画像，评估候选人简历的匹配度。

## 岗位画像
${profileContent}
${ruleSection}
## 候选人简历
${resumeContent}

## 评估要求
请严格按照以下格式输出评估结果：

候选人姓名：[从简历中提取]

匹配度等级：[高/中/低]

优势：
- （列出简历相对于画像的明显优势，每条一行，以 "- " 开头。如果没有明显优势，直接不写这一项）

不足：
- （列出简历相对于画像的明显不足，每条一行，以 "- " 开头。如果没有明显不足，直接不写这一项）

注意：
1. 以上规则匹配结果由系统自动提取，可能存在误差，请结合简历原文综合判断。
2. 优势与不足都应该基于画像与简历的具体内容进行判断，不要强行编写。
3. 如果确实没有明显优势或不足，对应的部分留空即可。
4. 直接输出结果，不要铺垫、不要客套话。`;
}

/**
 * 构建多候选人对比评估的 Prompt
 */
export function buildComparePrompt(
  profileContent: string,
  candidates: { name: string; content: string }[],
  ruleResults?: RuleMatchResult,
): string {
  const candidateSections = candidates
    .map(
      (c, i) => `### 候选人${i + 1}：${c.name}
${c.content}`
    )
    .join('\n\n');

  const ruleSection = buildRuleSection(ruleResults);

  return `你是一位专业的招聘顾问。请根据以下岗位画像，对比评估多位候选人与岗位的匹配情况。

## 岗位画像
${profileContent}
${ruleSection}
## 候选人简历
${candidateSections}

## 评估要求
请按照以下步骤和格式输出：

### 步骤1：提取评估维度
从岗位画像中提取关键评估维度（如学历、专业、工作经验年限、行业背景、关键技能、管理经验、项目经验、年龄阶段等），以列表形式列出。

### 步骤2：候选人对比
对每位候选人，按以下格式逐一输出各维度的评估：

---
姓名：{候选人姓名}

- 学历：{评估}
- 专业：{评估}
- 工作经验：{评估}
...
- 综合匹配度：高/中/低
---

注意：
1. 以上规则匹配结果由系统自动提取，可能存在误差，请结合简历原文综合判断。
2. 维度名称和数量根据画像内容灵活确定，不要使用固定模板。
3. 每个维度的评估要具体，引用简历中的实际信息。
4. 综合匹配度必须是"高"、"中"或"低"之一。
5. 直接输出结果，不要铺垫、不要客套话。`;
}

/**
 * 构建规则匹配结果文本段（注入 Prompt）
 */
function buildRuleSection(ruleResults?: RuleMatchResult): string {
  if (!ruleResults) return '';

  let section = '\n## 规则匹配结果（系统自动提取，供参考）\n\n';

  // 关键词
  if (ruleResults.keywordMatches.length > 0) {
    const foundCount = ruleResults.keywordMatches.filter((k) => k.found).length;
    const total = ruleResults.keywordMatches.length;
    section += `### 关键词命中情况（${foundCount}/${total}）\n`;
    for (const kw of ruleResults.keywordMatches) {
      const tag = kw.weight === 'required' ? '必备' : '加分';
      const status = kw.found ? '✓ 命中' : '✗ 未命中';
      section += `- [${status}] ${kw.keyword}（${tag}）`;
      if (kw.context && kw.found) {
        section += ` — 上下文：...${kw.context}...`;
      }
      section += '\n';
    }
    section += `\n关键词命中率：${Math.round(ruleResults.keywordHitRate * 100)}%\n`;
  }

  // 院校
  const { schoolTier } = ruleResults;
  section += '\n### 院校层级\n';
  section += `检测到院校：${schoolTier.detectedSchool || '未检测到'}\n`;
  if (schoolTier.tier) {
    section += `院校层级：${schoolTier.tier}\n`;
  }
  if (schoolTier.meetsRequirement != null) {
    section += `满足要求：${schoolTier.meetsRequirement ? '是' : '否'}\n`;
  }

  // 工作年限
  const { workYears } = ruleResults;
  section += '\n### 工作年限估算\n';
  section += `估算工作年限：${workYears.estimated != null ? workYears.estimated + '年' : '无法估算'}\n`;
  if (workYears.meetsRequirement != null) {
    section += `满足要求：${workYears.meetsRequirement ? '是' : '否'}\n`;
  }

  return section;
}
