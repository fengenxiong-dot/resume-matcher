import Store from 'electron-store';

interface StoreSchema {
  profiles: import('../shared/types').Profile[];
  modelConfigs: import('../shared/types').ModelConfig[];
  history: import('../shared/types').EvaluationRecord[];
}

const store = new Store<StoreSchema>({
  name: 'config',
  defaults: {
    profiles: [
      {
        id: 'builtin-1',
        name: '软件工程师',
        content: '岗位职责：负责软件系统设计、开发、测试与维护。\n岗位要求：\n1. 计算机相关专业本科及以上学历\n2. 熟练掌握至少一门编程语言（Java/Python/C++等）\n3. 熟悉常用数据结构与算法\n4. 具备良好的团队协作与沟通能力\n5. 有较强的学习能力与问题解决能力',
        isBuiltIn: true,
        createdAt: Date.now(),
        keywords: [
          { word: 'Java', weight: 'bonus', experienceYears: 2 },
          { word: 'Python', weight: 'bonus', experienceYears: 2 },
          { word: 'C++', weight: 'bonus', experienceYears: 2 },
        ],
        minWorkYears: 1,
        educationLevel: 'bachelor',
        schoolTierRequired: 'none',
      },
      {
        id: 'builtin-2',
        name: '硬件工程师',
        content: '岗位职责：负责硬件电路设计、PCB布局、调试与测试。\n岗位要求：\n1. 电子/通信/自动化相关专业本科及以上学历\n2. 熟练使用EDA工具（Altium/Cadence等）\n3. 熟悉模拟电路与数字电路设计\n4. 具备嵌入式开发经验者优先\n5. 有较强的动手能力与问题分析能力',
        isBuiltIn: true,
        createdAt: Date.now(),
        keywords: [
          { word: 'PCB', weight: 'required' },
          { word: '嵌入式', weight: 'bonus' },
          { word: 'Altium', weight: 'bonus' },
          { word: 'Cadence', weight: 'bonus' },
        ],
        minWorkYears: 1,
        educationLevel: 'bachelor',
        schoolTierRequired: 'none',
      },
      {
        id: 'builtin-3',
        name: '营销总监',
        content: '岗位职责：制定营销战略，带领团队完成市场拓展与品牌建设目标。\n岗位要求：\n1. 市场营销/工商管理相关专业本科及以上学历\n2. 8年以上市场营销经验，3年以上团队管理经验\n3. 具备出色的战略规划与执行能力\n4. 熟悉线上线下全渠道营销打法\n5. 优秀的沟通协调与领导力',
        isBuiltIn: true,
        createdAt: Date.now(),
        keywords: [
          { word: '团队管理', weight: 'required', experienceYears: 3 },
          { word: '品牌建设', weight: 'bonus' },
          { word: '全渠道', weight: 'bonus' },
        ],
        minWorkYears: 8,
        educationLevel: 'bachelor',
        schoolTierRequired: 'none',
      },
      {
        id: 'builtin-4',
        name: '营销主管',
        content: '岗位职责：执行营销计划，负责具体营销活动的策划与落地。\n岗位要求：\n1. 市场营销相关专业大专及以上学历\n2. 3年以上营销相关工作经验\n3. 熟悉主流社交媒体与数字营销工具\n4. 具备良好的文案撰写与活动策划能力\n5. 执行力强，能承受工作压力',
        isBuiltIn: true,
        createdAt: Date.now(),
        keywords: [
          { word: '社交媒体', weight: 'bonus' },
          { word: '文案', weight: 'bonus' },
          { word: '活动策划', weight: 'required' },
        ],
        minWorkYears: 3,
        educationLevel: 'college',
        schoolTierRequired: 'none',
      },
    ],
    modelConfigs: [
      {
        id: 'default-deepseek',
        name: 'DeepSeek',
        apiEndpoint: 'https://api.deepseek.com',
        apiKey: '',
        modelName: 'deepseek-chat',
        isDefault: true,
      },
      {
        id: 'default-kimi',
        name: 'Kimi',
        apiEndpoint: 'https://api.moonshot.cn/v1',
        apiKey: '',
        modelName: 'moonshot-v1-8k',
        isDefault: true,
      },
      {
        id: 'default-minimax',
        name: 'MiniMax',
        apiEndpoint: 'https://api.minimax.chat/v1',
        apiKey: '',
        modelName: 'MiniMax-M1',
        isDefault: true,
      },
    ],
    history: [],
  },
});

export default store;
