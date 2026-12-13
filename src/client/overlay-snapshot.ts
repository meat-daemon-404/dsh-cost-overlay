/**
 * Only the fields consumed by the standalone browser overlay. This is not the
 * host's deepseekCost projection: the bridge also supplies turns and budgets.
 */
import { exportCostMarkdown, formatYuan, hitRateOf } from '../core/pricing.ts';

export interface OverlaySnapshot {
  sessionId: string;
  startedAt: number;
  totalPromptTokens: number;
  totalCacheHitTokens: number;
  totalCacheMissTokens: number;
  totalCompletionTokens: number;
  totalTokens: number;
  totalCostYuan: number;
  turnCount: number;
  budgetYuan: number;
  warnThreshold: number;
  turns: ReadonlyArray<{ turnIndex: number; model: string; totalTokens: number; costYuan: number }>;
  byModel: Readonly<Record<string, {
    model: string;
    turns: number;
    promptTokens: number;
    completionTokens: number;
    costYuan: number;
  }>>;
  /** Optional: exact event-time savings, not a recomputation at today's rates. */
  settledCacheSavingsYuan?: number;
}

export function formatTokens(count: number): string {
  return count.toLocaleString('en-US');
}

export function overlayMetrics(snap: OverlaySnapshot) {
  const hitRate = hitRateOf(snap.totalCacheMissTokens, snap.totalCacheHitTokens);
  const utilization = snap.budgetYuan > 0 ? snap.totalCostYuan / snap.budgetYuan : 0;
  // Two different price histories can produce the same counts and cost.
  // Never present an unavailable savings figure as either zero or an estimate.
  const settled = snap.settledCacheSavingsYuan;
  const saved = snap.totalCacheHitTokens === 0 ? 0
    : settled !== undefined && Number.isFinite(settled) && settled >= 0 ? settled : null;
  return { hitRate, utilization, saved };
}

export function overlayReport(snap: OverlaySnapshot): string {
  const { hitRate, saved } = overlayMetrics(snap);
  const summary = exportCostMarkdown({
    // The latest settled turn does not establish the currently selected model.
    model: null,
    period: null,
    totals: {
      uncached: snap.totalCacheMissTokens,
      read: snap.totalCacheHitTokens,
      out: snap.totalCompletionTokens,
    },
    cost: snap.totalCostYuan,
    hitRate,
  });
  const lines = [summary, `- **Cache saved**: ${saved === null ? '-' : '¥' + formatYuan(saved)}`];
  // Per-model input is aggregated; do not invent a cache split for these rows.
  const rows = Object.values(snap.byModel);
  if (rows.length) {
    lines.push('', '| Model | Input | Output | Cost (CNY) |', '| :--- | ---: | ---: | ---: |');
    for (const row of rows) {
      const model = row.model.replace(/[\r\n]/g, ' ')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/\|/g, '&#124;').replace(/`/g, '&#96;');
      lines.push(`| <code>${model}</code> | ${formatTokens(row.promptTokens)} | ${formatTokens(row.completionTokens)} | ¥${formatYuan(row.costYuan)} |`);
    }
  }
  return lines.join('\n') + '\n';
}
