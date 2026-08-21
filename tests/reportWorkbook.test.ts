import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseProjectControlsWorkbook, requiredProjectControlSheets } from '../src/lib/reportWorkbook';

describe('seven-sheet Project Controls workbook import', () => {
  const file = readFileSync(resolve(process.cwd(), 'public/templates/PTSC_MC_Project_Controls_Input_Template.xlsx'));
  const result = parseProjectControlsWorkbook(Uint8Array.from(file));

  it('loads the governed seven-sheet schema and four demo projects', () => {
    expect(requiredProjectControlSheets).toHaveLength(7);
    expect(result.projects).toHaveLength(4);
    expect(result.scopes).toHaveLength(5);
    expect(result.scopes[0].id).toBe('ALL');
    expect(result.scopes[0].reportingDate).toBe('2026-08-10');
    expect(result.ignoredSheets).toEqual([]);
  });

  it('refreshes all nine reporting datasets from Excel rows', () => {
    for (const project of result.projects) {
      expect(project.gantt.length).toBeGreaterThan(8);
      expect(project.burndown.length).toBe(8);
      expect(project.evm.length).toBe(8);
      expect(project.budget.length).toBeGreaterThan(3);
      expect(project.resources.length).toBe(8);
      expect(project.risks.length).toBe(6);
      expect(project.progress.overallProgress).toBeGreaterThanOrEqual(0);
      expect(project.milestoneTrends.length).toBe(30);
      expect(project.flowSnapshots.length).toBe(96);
    }
  });

  it('reconciles formula-equivalent cost and finance metrics in the browser model', () => {
    for (const project of result.projects) {
      const latest = project.evm.at(-1)!;
      expect(Number.isFinite(latest.ev / latest.pv)).toBe(true);
      expect(Number.isFinite(latest.ev / latest.ac)).toBe(true);
      expect(project.database.costEvm.every((row) => row.eac === row.actualCostAc + row.forecastRemaining)).toBe(true);
      expect(project.finance.accountsReceivable).toBe(project.finance.invoiced - project.finance.cashCollected);
    }
  });

  it('keeps stable business keys for cumulative-flow snapshots', () => {
    for (const project of result.projects) {
      const dates = new Set(project.flowSnapshots.map((row) => row.reportingDate));
      const items = new Set(project.flowSnapshots.map((row) => row.itemId));
      expect(project.flowSnapshots).toHaveLength(dates.size * items.size);
    }
  });
});
