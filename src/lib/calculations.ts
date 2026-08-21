import type { EstimationCase, NumericValue } from '../types';

export const n = (value: NumericValue | undefined | null): number => {
  if (value === '' || value == null) return 0;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

export const pct = (value: NumericValue | undefined | null): number => n(value) / 100;

export interface ScopeResult {
  managedNet: number;
  profit: number;
  finalScope: number;
  generalCost: number;
  riskCost: number;
}

export interface EstimateResult {
  directFab: number;
  precom: number;
  fabricationTotal: number;
  referenceEpc: number;
  ma: number;
  engineering: number;
  procurement: number;
  brownfield: number;
  ti: number;
  huc: number;
  epcNet: number;
  offshoreNet: number;
  scopeResults: Record<string, ScopeResult>;
  a: number;
  b: number;
  finalBid: number;
  allocationTotal: number;
  reconciliation: number;
  invalidGrossUp: boolean;
}

const scopeHas = (scope: string, bucket: string) => {
  const map: Record<string, string[]> = {
    E: ['MA', 'E'],
    EP: ['MA', 'E', 'P'],
    PC: ['MA', 'P', 'C'],
    pC: ['MA', 'P', 'C'],
    ePC: ['MA', 'E', 'P', 'C'],
    EPC: ['MA', 'E', 'P', 'C'],
    EPCI: ['MA', 'E', 'P', 'C', 'TI'],
    EPCIC: ['MA', 'E', 'P', 'C', 'TI', 'HUC'],
    'EPCIC-BF': ['MA', 'E', 'P', 'C', 'TI', 'HUC', 'BF'],
  };
  return (map[scope] ?? ['MA', 'E', 'P', 'C']).includes(bucket);
};

export const activeBuckets = (estimate: EstimationCase): string[] => {
  const all = ['MA', 'E', 'P', 'C', 'TI', 'HUC', 'BF'];
  return all.filter((bucket) => scopeHas(estimate.scope, bucket) || ((bucket === 'TI' || bucket === 'HUC') && estimate.offshore.enabledOverride));
};

const commercialize = (managedNet: number, profitRate: number, generalRate: number, riskRate: number): ScopeResult => {
  const profit = managedNet * profitRate;
  const divisor = 1 - generalRate - riskRate;
  if (divisor <= 0) return { managedNet, profit, finalScope: 0, generalCost: 0, riskCost: 0 };
  const finalScope = (managedNet + profit) / divisor;
  return {
    managedNet,
    profit,
    finalScope,
    generalCost: finalScope * generalRate,
    riskCost: finalScope * riskRate,
  };
};

export const calculateEstimate = (estimate: EstimationCase): EstimateResult => {
  const directFab = estimate.components.reduce((sum, row) => sum + n(row.weight) * n(row.chosenRate), 0);
  const precom = estimate.costs.precomMode === 'lumpSum'
    ? n(estimate.costs.precomLumpSum)
    : pct(estimate.costs.precomPercent) >= 1
      ? 0
      : directFab * pct(estimate.costs.precomPercent) / (1 - pct(estimate.costs.precomPercent));
  const fabricationTotal = directFab + precom;
  const cAllocation = pct(estimate.allocations.fabrication);
  const referenceEpc = cAllocation > 0 ? fabricationTotal / cAllocation : 0;

  const performanceBond = referenceEpc * pct(estimate.costs.performanceCoverage) * pct(estimate.costs.performanceFee) * n(estimate.costs.projectYears);
  const warrantyBond = referenceEpc * pct(estimate.costs.warrantyCoverage) * pct(estimate.costs.warrantyFee) * n(estimate.costs.warrantyYears);
  const maBuildUp = performanceBond + warrantyBond + n(estimate.costs.marketing) + n(estimate.costs.pmt) + n(estimate.costs.officeFacility) + n(estimate.costs.insurance) + n(estimate.costs.teamBuilding);
  const ma = estimate.costs.maMode === 'manual' ? n(estimate.costs.maManual) : estimate.costs.maMode === 'allocation' ? referenceEpc * pct(estimate.allocations.ma) : maBuildUp;
  const engineeringBuildUp = n(estimate.costs.engineeringHours) * n(estimate.costs.engineeringRate) + n(estimate.costs.software) + n(estimate.costs.travel);
  const engineering = estimate.costs.engineeringMode === 'manual' ? n(estimate.costs.engineeringManual) : estimate.costs.engineeringMode === 'allocation' ? referenceEpc * pct(estimate.allocations.engineering) : engineeringBuildUp;
  const procurementResidual = referenceEpc - ma - engineering - fabricationTotal;
  const procurement = estimate.allocations.procurementMode === 'manual' ? n(estimate.costs.procurementManual) : Math.max(0, procurementResidual);
  const brownfield = scopeHas(estimate.scope, 'BF') ? n(estimate.costs.brownfield) : 0;
  const highLevelRaw: Record<string, number> = { MA: ma, E: engineering, P: procurement, C: fabricationTotal, BF: brownfield };
  const detailedRaw = estimate.detailedRows.reduce<Record<string, number>>((totals, row) => {
    const bucket = row.allocation || 'C';
    totals[bucket] = (totals[bucket] ?? 0) + n(row.qty) * n(row.unitRate) * (n(row.factor) || 1);
    return totals;
  }, {});
  const useDetailed = estimate.approach !== 'Level 1 — High Level / Top-down';
  const baseRaw: Record<string, number> = Object.fromEntries(['MA', 'E', 'P', 'C', 'BF'].map((bucket) => [bucket, useDetailed && detailedRaw[bucket] != null ? detailedRaw[bucket] : highLevelRaw[bucket]]));
  const epcNet = (scopeHas(estimate.scope, 'MA') ? baseRaw.MA : 0) + (scopeHas(estimate.scope, 'E') ? baseRaw.E : 0) + (scopeHas(estimate.scope, 'P') ? baseRaw.P : 0) + (scopeHas(estimate.scope, 'C') ? baseRaw.C : 0) + (scopeHas(estimate.scope, 'BF') ? baseRaw.BF : 0);
  const ti = !(scopeHas(estimate.scope, 'TI') || estimate.offshore.enabledOverride) ? 0
    : estimate.offshore.tiMode === 'percent' ? epcNet * pct(estimate.offshore.tiPercent)
      : estimate.offshore.tiMode === 'lumpSum' ? n(estimate.offshore.tiLumpSum)
        : n(estimate.offshore.htvDays) * n(estimate.offshore.htvRate) + n(estimate.offshore.hlvDays) * n(estimate.offshore.hlvRate) + n(estimate.offshore.otherOffshore);
  const huc = !(scopeHas(estimate.scope, 'HUC') || estimate.offshore.enabledOverride) ? 0
    : estimate.offshore.hucMode === 'percent' ? epcNet * pct(estimate.offshore.hucPercent)
      : estimate.offshore.hucMode === 'lumpSum' ? n(estimate.offshore.hucLumpSum)
        : n(estimate.offshore.hucDays) * n(estimate.offshore.hucRate) + n(estimate.offshore.hucExternal);
  const offshoreNet = ti + huc;

  const escalationFactor = 1 + pct(estimate.costs.escalation);
  const reserveFactor = 1 + pct(estimate.costs.bdaReserve);
  const raw: Record<string, number> = { ...baseRaw, TI: ti, HUC: huc };
  const scopeResults: Record<string, ScopeResult> = {};
  let invalidGrossUp = false;
  for (const bucket of activeBuckets(estimate)) {
    const general = pct(estimate.commercial.general[bucket]);
    const risk = pct(estimate.commercial.risk[bucket]);
    if (general + risk >= 1) invalidGrossUp = true;
    scopeResults[bucket] = commercialize(raw[bucket] * escalationFactor * reserveFactor, pct(estimate.commercial.profit[bucket]), general, risk);
  }
  const a = Object.values(scopeResults).reduce((sum, row) => sum + row.managedNet, 0);
  const finalBid = invalidGrossUp ? 0 : Object.values(scopeResults).reduce((sum, row) => sum + row.finalScope, 0);
  const b = invalidGrossUp ? 0 : finalBid - a;
  const allocationTotal = n(estimate.allocations.ma) + n(estimate.allocations.engineering) + n(estimate.allocations.procurement) + n(estimate.allocations.fabrication);
  return { directFab, precom, fabricationTotal: baseRaw.C, referenceEpc, ma: baseRaw.MA, engineering: baseRaw.E, procurement: baseRaw.P, brownfield: baseRaw.BF, ti, huc, epcNet, offshoreNet, scopeResults, a, b, finalBid, allocationTotal, reconciliation: referenceEpc - epcNet, invalidGrossUp };
};

export const formatMoney = (value: number, currency = 'USD', compact = true): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    notation: compact ? 'compact' : 'standard',
    maximumFractionDigits: compact ? 2 : 0,
  }).format(Number.isFinite(value) ? value : 0);
};

export const calculateScenario = (baseManagedNet: number, scenario: { contingencyPct: number; profitPct: number; generalPct: number; riskPct: number }) => {
  const a = baseManagedNet * (1 + scenario.contingencyPct / 100);
  const profit = a * scenario.profitPct / 100;
  const divisor = 1 - scenario.generalPct / 100 - scenario.riskPct / 100;
  const final = divisor > 0 ? (a + profit) / divisor : 0;
  return { a, b: final - a, final, valid: divisor > 0 };
};
