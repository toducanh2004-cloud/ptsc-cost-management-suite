import { describe, expect, it } from 'vitest';
import { makeEstimation } from '../data/seed';
import { activeBuckets, calculateEstimate, calculateScenario } from '../lib/calculations';

describe('cost calculation engine', () => {
  it('calculates component-level fabrication and grossed-up final bid', () => {
    const estimate = makeEstimation(0);
    const result = calculateEstimate(estimate);
    const expectedDirect = estimate.components.reduce((sum, row) => sum + Number(row.weight) * Number(row.chosenRate), 0);
    expect(result.directFab).toBeCloseTo(expectedDirect, 4);
    expect(result.precom).toBeCloseTo(expectedDirect * 0.025 / 0.975, 4);
    expect(result.finalBid).toBeCloseTo(result.a + result.b, 4);
  });

  it('calculates General Cost and Risk as percentages of final scope', () => {
    const result = calculateEstimate(makeEstimation(0));
    for (const scope of Object.values(result.scopeResults)) {
      expect(scope.generalCost).toBeCloseTo(scope.finalScope * 0.035, 4);
      expect(scope.riskCost).toBeCloseTo(scope.finalScope * 0.025, 4);
      expect(scope.finalScope).toBeCloseTo(scope.managedNet + scope.profit + scope.generalCost + scope.riskCost, 4);
    }
  });

  it('preserves empty numeric semantics without producing NaN', () => {
    const estimate = makeEstimation(0);
    estimate.components[0].weight = '';
    estimate.costs.engineeringManual = '';
    const result = calculateEstimate(estimate);
    expect(Number.isFinite(result.finalBid)).toBe(true);
    expect(Number.isFinite(result.a)).toBe(true);
  });

  it('activates Offshore and Brownfield buckets from canonical scope', () => {
    const estimate = makeEstimation(0);
    estimate.scope = 'EPCIC-BF';
    expect(activeBuckets(estimate)).toEqual(['MA', 'E', 'P', 'C', 'TI', 'HUC', 'BF']);
    estimate.scope = 'E';
    expect(activeBuckets(estimate)).toEqual(['MA', 'E']);
  });

  it('blocks invalid company gross-up', () => {
    const estimate = makeEstimation(0);
    estimate.commercial.general.MA = 70;
    estimate.commercial.risk.MA = 30;
    const result = calculateEstimate(estimate);
    expect(result.invalidGrossUp).toBe(true);
    expect(result.finalBid).toBe(0);
  });

  it('keeps scenario overlays independent from the base managed net', () => {
    const base = 100_000_000;
    const scenario = { contingencyPct: 4, profitPct: 9, generalPct: 4, riskPct: 4 };
    const result = calculateScenario(base, scenario);
    expect(result.a).toBe(104_000_000);
    expect(result.final).toBeGreaterThan(result.a);
    expect(base).toBe(100_000_000);
  });
});
