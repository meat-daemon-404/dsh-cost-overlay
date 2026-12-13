export type Locale = 'zh' | 'en';

export interface Translations {
  'overlay.pill.calls': string;
  'overlay.pill.Collapse': string;
  'overlay.pill.Expand': string;
  'overlay.detail.sessionUsage': string;
  'overlay.detail.totalTokens': string;
  'overlay.detail.prompt': string;
  'overlay.detail.completion': string;
  'overlay.detail.cacheHit': string;
  'overlay.detail.cacheSaved': string;
  'overlay.detail.cost': string;
  'overlay.detail.turns': string;
  'overlay.detail.budget': string;
  'overlay.detail.budgetRemaining': string;
  'overlay.detail.budgetExceeded': string;
  'overlay.detail.recentTurns': string;
  'overlay.detail.byModel': string;
  'overlay.detail.noCalls': string;
  'overlay.detail.reset': string;
  'overlay.detail.copyReport': string;
  'overlay.detail.copiedReport': string;
  'overlay.detail.minimize': string;
  'overlay.detail.close': string;
  'overlay.turn.cached': string;
}

const overlayZh: Translations = {
  'overlay.pill.calls': '次',
  'overlay.pill.Collapse': '收起用量详情',
  'overlay.pill.Expand': '展开用量详情',
  'overlay.detail.sessionUsage': '本次会话用量',
  'overlay.detail.totalTokens': '总 Token',
  'overlay.detail.prompt': '输入 (Prompt)',
  'overlay.detail.completion': '输出 (Completion)',
  'overlay.detail.cacheHit': '缓存命中率',
  'overlay.detail.cacheSaved': '缓存已省',
  'overlay.detail.cost': '预估花费',
  'overlay.detail.turns': '对话轮次',
  'overlay.detail.budget': '会话预算',
  'overlay.detail.budgetRemaining': '剩余',
  'overlay.detail.budgetExceeded': '已超支',
  'overlay.detail.recentTurns': '最近轮次明细',
  'overlay.detail.byModel': '按模型统计',
  'overlay.detail.noCalls': '等待第一次模型调用…',
  'overlay.detail.reset': '重置会话计数',
  'overlay.detail.copyReport': '复制费用报告',
  'overlay.detail.copiedReport': '已复制报告 ✓',
  'overlay.detail.minimize': '最小化为胶囊',
  'overlay.detail.close': '收起',
  'overlay.turn.cached': '缓存',
};

const overlayEn: Translations = {
  'overlay.pill.calls': 'calls',
  'overlay.pill.Collapse': 'Collapse usage details',
  'overlay.pill.Expand': 'Expand usage details',
  'overlay.detail.sessionUsage': 'Session Usage',
  'overlay.detail.totalTokens': 'Total Tokens',
  'overlay.detail.prompt': 'Prompt',
  'overlay.detail.completion': 'Completion',
  'overlay.detail.cacheHit': 'Cache hit rate',
  'overlay.detail.cacheSaved': 'Cache saved',
  'overlay.detail.cost': 'Est. cost',
  'overlay.detail.turns': 'Turns',
  'overlay.detail.budget': 'Session budget',
  'overlay.detail.budgetRemaining': 'left',
  'overlay.detail.budgetExceeded': 'exceeded',
  'overlay.detail.recentTurns': 'Recent turns',
  'overlay.detail.byModel': 'By model',
  'overlay.detail.noCalls': 'Waiting for first LLM call…',
  'overlay.detail.reset': 'Reset session counter',
  'overlay.detail.copyReport': 'Copy cost report',
  'overlay.detail.copiedReport': 'Report copied ✓',
  'overlay.detail.minimize': 'Minimize to pill',
  'overlay.detail.close': 'Collapse',
  'overlay.turn.cached': 'cached',
};

// The DSH locale namespace serves both surfaces. Keep the standalone overlay
// dictionaries separate so getTranslations() retains its original shape.
export const zh = {
  ...overlayZh,
  'settings.title': 'DeepSeek 费用悬浮条',
  'settings.description': '查看本次会话的累计花费，按模型和时段设置单价。',
  'settings.enabled': '启用',
  'settings.enabledHint': '按本次会话的 Token 用量估算费用。',
  'settings.on': '开',
  'settings.off': '关',
  'settings.reset': '恢复默认',
  'settings.invalidNumber': '请输入有效数字',
  'settings.group.flat': '统一单价',
  'settings.group.peak': '高峰单价',
  'settings.group.offpeak': '低谷单价',
  'settings.cell.hit': '缓存命中输入',
  'settings.cell.miss': '缓存未命中输入',
  'settings.cell.out': '输出',
  'settings.fieldsHint': '单价单位为元/百万 Token。留空使用默认单价。',
  'settings.save': '保存',
  'settings.discard': '放弃',
  'settings.saving': '保存中…',
  'settings.failed': '保存失败',
};

export type CostKey = keyof typeof zh;

export const en = {
  ...overlayEn,
  'settings.title': 'DeepSeek cost overlay',
  'settings.description': 'View session costs and set unit prices by model and period.',
  'settings.enabled': 'Enabled',
  'settings.enabledHint': 'Estimate costs from the token usage in this session.',
  'settings.on': 'On',
  'settings.off': 'Off',
  'settings.reset': 'Reset',
  'settings.invalidNumber': 'Enter a valid number',
  'settings.group.flat': 'Flat prices',
  'settings.group.peak': 'Peak prices',
  'settings.group.offpeak': 'Off-peak prices',
  'settings.cell.hit': 'Cache-hit input',
  'settings.cell.miss': 'Cache-miss input',
  'settings.cell.out': 'Output',
  'settings.fieldsHint': 'Prices are in CNY per million tokens. Leave blank to use the default price.',
  'settings.save': 'Save',
  'settings.discard': 'Discard',
  'settings.saving': 'Saving…',
  'settings.failed': 'Save failed',
} satisfies Record<CostKey, string>;

export function getTranslations(locale: Locale = 'zh'): Translations {
  return locale === 'en' ? overlayEn : overlayZh;
}
