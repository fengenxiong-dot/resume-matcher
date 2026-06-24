// 高校层级数据：985 / 211 / 双一流
// 数据来源：教育部公布名单

export interface SchoolEntry {
  name: string;
  shortNames?: string[];
  tier: '985' | '211' | '双一流';
}

const _985 = '985' as const;
const _211 = '211' as const;
const _SL = '双一流' as const;

// 985 高校（39 所，均为 211 和 双一流）
const SCHOOLS_985: SchoolEntry[] = [
  { name: '北京大学', shortNames: ['北大'], tier: _985 },
  { name: '清华大学', shortNames: ['清华'], tier: _985 },
  { name: '复旦大学', shortNames: ['复旦'], tier: _985 },
  { name: '上海交通大学', shortNames: ['上海交大', '上交'], tier: _985 },
  { name: '浙江大学', shortNames: ['浙大'], tier: _985 },
  { name: '南京大学', shortNames: ['南大'], tier: _985 },
  { name: '中国科学技术大学', shortNames: ['中科大', '中国科大'], tier: _985 },
  { name: '哈尔滨工业大学', shortNames: ['哈工大'], tier: _985 },
  { name: '西安交通大学', shortNames: ['西安交大', '西交'], tier: _985 },
  { name: '中国人民大学', shortNames: ['人大'], tier: _985 },
  { name: '北京师范大学', shortNames: ['北师大'], tier: _985 },
  { name: '南开大学', shortNames: ['南开'], tier: _985 },
  { name: '天津大学', shortNames: ['天大'], tier: _985 },
  { name: '大连理工大学', shortNames: ['大工'], tier: _985 },
  { name: '东北大学', shortNames: [], tier: _985 },
  { name: '吉林大学', shortNames: ['吉大'], tier: _985 },
  { name: '同济大学', shortNames: ['同济'], tier: _985 },
  { name: '华东师范大学', shortNames: ['华东师大'], tier: _985 },
  { name: '东南大学', shortNames: [], tier: _985 },
  { name: '厦门大学', shortNames: ['厦大'], tier: _985 },
  { name: '山东大学', shortNames: ['山大'], tier: _985 },
  { name: '中国海洋大学', shortNames: ['中国海大'], tier: _985 },
  { name: '武汉大学', shortNames: ['武大'], tier: _985 },
  { name: '华中科技大学', shortNames: ['华中科大', '华科'], tier: _985 },
  { name: '湖南大学', shortNames: [], tier: _985 },
  { name: '中南大学', shortNames: [], tier: _985 },
  { name: '中山大学', shortNames: ['中大'], tier: _985 },
  { name: '华南理工大学', shortNames: ['华南理工'], tier: _985 },
  { name: '四川大学', shortNames: ['川大'], tier: _985 },
  { name: '重庆大学', shortNames: ['重大'], tier: _985 },
  { name: '电子科技大学', shortNames: ['电子科大'], tier: _985 },
  { name: '西北工业大学', shortNames: ['西工大'], tier: _985 },
  { name: '兰州大学', shortNames: ['兰大'], tier: _985 },
  { name: '国防科技大学', shortNames: ['国防科大'], tier: _985 },
  { name: '北京航空航天大学', shortNames: ['北航'], tier: _985 },
  { name: '北京理工大学', shortNames: ['北理工'], tier: _985 },
  { name: '中国农业大学', shortNames: ['中国农大'], tier: _985 },
  { name: '中央民族大学', shortNames: ['中央民大'], tier: _985 },
  { name: '西北农林科技大学', shortNames: ['西北农林'], tier: _985 },
];

// 非 985 的 211 高校
const SCHOOLS_211: SchoolEntry[] = [
  { name: '北京交通大学', shortNames: ['北交大', '北交'], tier: _211 },
  { name: '北京工业大学', shortNames: ['北工大'], tier: _211 },
  { name: '北京科技大学', shortNames: ['北科大'], tier: _211 },
  { name: '北京化工大学', shortNames: ['北化'], tier: _211 },
  { name: '北京邮电大学', shortNames: ['北邮'], tier: _211 },
  { name: '北京林业大学', shortNames: ['北林'], tier: _211 },
  { name: '北京协和医学院', shortNames: ['协和'], tier: _211 },
  { name: '北京中医药大学', shortNames: ['北中医'], tier: _211 },
  { name: '北京外国语大学', shortNames: ['北外'], tier: _211 },
  { name: '中国传媒大学', shortNames: ['中传'], tier: _211 },
  { name: '中央财经大学', shortNames: ['中财', '央财'], tier: _211 },
  { name: '对外经济贸易大学', shortNames: ['对外经贸', '贸大'], tier: _211 },
  { name: '北京体育大学', shortNames: ['北体'], tier: _211 },
  { name: '中央音乐学院', shortNames: [], tier: _211 },
  { name: '中国政法大学', shortNames: ['法大'], tier: _211 },
  { name: '华北电力大学', shortNames: ['华电'], tier: _211 },
  { name: '中国矿业大学（北京）', shortNames: ['中国矿业大学(北京)', '中国矿大(北京)'], tier: _211 },
  { name: '中国石油大学（北京）', shortNames: ['中国石油大学(北京)'], tier: _211 },
  { name: '中国地质大学（北京）', shortNames: ['中国地质大学(北京)'], tier: _211 },
  { name: '河北工业大学', shortNames: [], tier: _211 },
  { name: '太原理工大学', shortNames: [], tier: _211 },
  { name: '内蒙古大学', shortNames: [], tier: _211 },
  { name: '辽宁大学', shortNames: [], tier: _211 },
  { name: '大连海事大学', shortNames: [], tier: _211 },
  { name: '延边大学', shortNames: [], tier: _211 },
  { name: '东北师范大学', shortNames: ['东北师大'], tier: _211 },
  { name: '哈尔滨工程大学', shortNames: ['哈工程'], tier: _211 },
  { name: '东北农业大学', shortNames: [], tier: _211 },
  { name: '东北林业大学', shortNames: [], tier: _211 },
  { name: '华东理工大学', shortNames: ['华理'], tier: _211 },
  { name: '东华大学', shortNames: [], tier: _211 },
  { name: '上海外国语大学', shortNames: ['上外'], tier: _211 },
  { name: '上海财经大学', shortNames: ['上财'], tier: _211 },
  { name: '上海大学', shortNames: ['上大'], tier: _211 },
  { name: '苏州大学', shortNames: [], tier: _211 },
  { name: '南京航空航天大学', shortNames: ['南航'], tier: _211 },
  { name: '南京理工大学', shortNames: ['南理工'], tier: _211 },
  { name: '中国矿业大学', shortNames: ['中国矿大'], tier: _211 },
  { name: '河海大学', shortNames: [], tier: _211 },
  { name: '江南大学', shortNames: [], tier: _211 },
  { name: '南京农业大学', shortNames: [], tier: _211 },
  { name: '中国药科大学', shortNames: [], tier: _211 },
  { name: '南京师范大学', shortNames: ['南师大'], tier: _211 },
  { name: '安徽大学', shortNames: [], tier: _211 },
  { name: '合肥工业大学', shortNames: ['合工大'], tier: _211 },
  { name: '福州大学', shortNames: [], tier: _211 },
  { name: '南昌大学', shortNames: [], tier: _211 },
  { name: '郑州大学', shortNames: [], tier: _211 },
  { name: '中国地质大学（武汉）', shortNames: ['中国地质大学(武汉)'], tier: _211 },
  { name: '武汉理工大学', shortNames: ['武理工'], tier: _211 },
  { name: '华中农业大学', shortNames: [], tier: _211 },
  { name: '华中师范大学', shortNames: ['华中师大'], tier: _211 },
  { name: '中南财经政法大学', shortNames: ['中南财大'], tier: _211 },
  { name: '湖南师范大学', shortNames: ['湖南师大'], tier: _211 },
  { name: '暨南大学', shortNames: [], tier: _211 },
  { name: '华南师范大学', shortNames: ['华南师大'], tier: _211 },
  { name: '广西大学', shortNames: [], tier: _211 },
  { name: '海南大学', shortNames: [], tier: _211 },
  { name: '西南交通大学', shortNames: ['西南交大'], tier: _211 },
  { name: '西南大学', shortNames: [], tier: _211 },
  { name: '西南财经大学', shortNames: ['西南财大'], tier: _211 },
  { name: '贵州大学', shortNames: [], tier: _211 },
  { name: '云南大学', shortNames: [], tier: _211 },
  { name: '西藏大学', shortNames: [], tier: _211 },
  { name: '西北大学', shortNames: [], tier: _211 },
  { name: '西安电子科技大学', shortNames: ['西电'], tier: _211 },
  { name: '长安大学', shortNames: [], tier: _211 },
  { name: '陕西师范大学', shortNames: ['陕师大'], tier: _211 },
  { name: '青海大学', shortNames: [], tier: _211 },
  { name: '宁夏大学', shortNames: [], tier: _211 },
  { name: '新疆大学', shortNames: [], tier: _211 },
  { name: '石河子大学', shortNames: [], tier: _211 },
  { name: '中国石油大学（华东）', shortNames: ['中国石油大学(华东)'], tier: _211 },
  { name: '第二军医大学', shortNames: [], tier: _211 },
  { name: '第四军医大学', shortNames: [], tier: _211 },
];

// 非 985/211 的双一流高校
const SCHOOLS_DOUBLE_FIRST_CLASS: SchoolEntry[] = [
  { name: '中国科学院大学', shortNames: ['国科大'], tier: _SL },
  { name: '南方科技大学', shortNames: ['南科大'], tier: _SL },
  { name: '上海科技大学', shortNames: ['上科大'], tier: _SL },
  { name: '南京邮电大学', shortNames: ['南邮'], tier: _SL },
  { name: '南京信息工程大学', shortNames: [], tier: _SL },
  { name: '南京林业大学', shortNames: [], tier: _SL },
  { name: '南京医科大学', shortNames: [], tier: _SL },
  { name: '广州医科大学', shortNames: [], tier: _SL },
  { name: '华南农业大学', shortNames: [], tier: _SL },
  { name: '南方医科大学', shortNames: [], tier: _SL },
  { name: '湘潭大学', shortNames: [], tier: _SL },
  { name: '山西大学', shortNames: [], tier: _SL },
  { name: '河南大学', shortNames: [], tier: _SL },
  { name: '天津工业大学', shortNames: [], tier: _SL },
  { name: '天津中医药大学', shortNames: [], tier: _SL },
  { name: '成都理工大学', shortNames: [], tier: _SL },
  { name: '成都中医药大学', shortNames: [], tier: _SL },
  { name: '西南石油大学', shortNames: [], tier: _SL },
  { name: '首都师范大学', shortNames: ['首师大'], tier: _SL },
  { name: '外交学院', shortNames: [], tier: _SL },
  { name: '中国人民公安大学', shortNames: ['公安大学'], tier: _SL },
  { name: '中国音乐学院', shortNames: [], tier: _SL },
  { name: '中央美术学院', shortNames: ['央美'], tier: _SL },
  { name: '中央戏剧学院', shortNames: ['中戏'], tier: _SL },
  { name: '中国美术学院', shortNames: ['国美'], tier: _SL },
  { name: '上海音乐学院', shortNames: [], tier: _SL },
  { name: '上海体育大学', shortNames: [], tier: _SL },
  { name: '上海海洋大学', shortNames: [], tier: _SL },
  { name: '上海中医药大学', shortNames: [], tier: _SL },
];

export const SCHOOL_LIST: SchoolEntry[] = [
  ...SCHOOLS_985,
  ...SCHOOLS_211,
  ...SCHOOLS_DOUBLE_FIRST_CLASS,
];

// 学历相关关键词，用于在简历中定位教育段落
const EDUCATION_KEYWORDS = ['毕业', '学历', '本科', '硕士', '博士', '大专', '教育背景', '教育经历', '学校', '院校', '专业'];

/**
 * 尝试从简历文本中提取教育相关段落（以缩小院校匹配范围）
 */
function extractEducationContext(text: string): string {
  // 策略：找到第一个教育关键词前后各 200 字符
  for (const kw of EDUCATION_KEYWORDS) {
    const idx = text.indexOf(kw);
    if (idx !== -1) {
      const start = Math.max(0, idx - 200);
      const end = Math.min(text.length, idx + 200);
      return text.slice(start, end);
    }
  }
  // 回退：返回整个文本
  return text;
}

/**
 * 在简历中检测院校并返回层级信息
 */
export function lookupSchool(text: string): SchoolEntry | null {
  if (!text) return null;

  // 优先在教育上下文中查找
  const context = extractEducationContext(text);

  for (const school of SCHOOL_LIST) {
    // 按全名匹配
    if (context.includes(school.name)) return school;

    // 按简称匹配
    for (const sn of school.shortNames || []) {
      if (context.includes(sn)) return school;
    }
  }

  // 回退：在整个文本中搜索（避免教育段落中没找到的情况）
  for (const school of SCHOOL_LIST) {
    if (text.includes(school.name)) return school;
    for (const sn of school.shortNames || []) {
      if (text.includes(sn)) return school;
    }
  }

  return null;
}

/**
 * 判断检测到的院校是否满足画像要求的层级
 */
export function checkTierRequirement(
  detectedTier: string | null,
  requiredTier?: string
): boolean | null {
  if (!detectedTier || !requiredTier || requiredTier === 'none') return null;

  switch (requiredTier) {
    case '985':
      return detectedTier === '985';
    case '211':
      return detectedTier === '985' || detectedTier === '211';
    case 'double_first_class':
      return detectedTier === '985' || detectedTier === '211' || detectedTier === '双一流';
    default:
      return null;
  }
}
