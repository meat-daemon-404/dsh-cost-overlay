import { describe, expect, it } from 'vitest';
import { formatTokens, overlayMetrics, overlayReport, type OverlaySnapshot } from '../src/client/overlay-snapshot.ts';

const example: OverlaySnapshot = {
  sessionId: 'fixture',
  startedAt: 0,
  totalPromptTokens: 31_000,
  totalCacheHitTokens: 30_000,
  totalCacheMissTokens: 1_000,
  totalCompletionTokens: 1_000,
  totalTokens: 32_000,
  totalCostYuan: 0.01125,
  turnCount: 2,
  warnThreshold: 0.8,
  budgetYuan: 1,
  turns: [],
  byModel: {
    a: { model: 'a', turns: 2, promptTokens: 31_000, completionTokens: 1_000, costYuan: 0.01125 },
  },
};

describe('standalone overlay snapshot', () => {
  it('keeps integer counts exact and uses disjoint inputs for the ratio', () => {
    expect(formatTokens(1_023_456)).toBe('1,023,456');
    expect(overlayMetrics(example).hitRate).toBeCloseTo(30 / 31);
  });

  it('does not turn missing samples into a zero-percent hit rate', () => {
    const empty = { ...example, totalCacheHitTokens: 0, totalCacheMissTokens: 0 };
    expect(overlayMetrics(empty)).toMatchObject({ hitRate: null, saved: 0 });
    expect(overlayReport(empty)).toContain('**-** hit rate');
  });

  it('does not synthesize historical savings from totals or a current rate', () => {
    expect(overlayMetrics(example).saved).toBeNull();
    expect(overlayReport(example)).toContain('**Cache saved**: -');
    for (const saved of [0.087, 0.0435, 0]) {
      expect(overlayMetrics({ ...example, settledCacheSavingsYuan: saved }).saved).toBe(saved);
    }
    for (const bad of [-1, Number.NaN, Infinity]) {
      expect(overlayMetrics({ ...example, settledCacheSavingsYuan: bad }).saved).toBeNull();
    }
  });

  it('allows over-budget amounts, treating disabled budgets as unmetered', () => {
    expect(overlayMetrics({ ...example, budgetYuan: 0 }).utilization).toBe(0);
    expect(overlayMetrics({ ...example, budgetYuan: 0.01 }).utilization).toBeCloseTo(1.125);
  });

  it('maps actual bridge fields for the shared Markdown exporter', () => {
    const md = overlayReport({ ...example, settledCacheSavingsYuan: 0.0435 });
    expect(md).toContain('`1,000` uncached / `30,000` cache-hit (**97%** hit rate)');
    expect(md).toContain('**Output Tokens**: `1,000`');
    expect(md).toContain('**Accumulated Cost**: **¥0.0112**');
    expect(md).toContain('**Cache saved**: ¥0.0435');
    expect(md).toContain('| <code>a</code> | 31,000 | 1,000 | ¥0.0112 |');
    expect(md).not.toContain(example.sessionId);
  });

  it('does not split the model table when labels contain formatting characters', () => {
    const row = { model: 'x|y\nz`', turns: 1, promptTokens: 10, completionTokens: 2, costYuan: 1 };
    expect(overlayReport({ ...example, byModel: { x: row } })).toContain('<code>x&#124;y z&#96;</code>');
  });
});
