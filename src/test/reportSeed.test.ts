import { describe, expect, it } from 'vitest';
import { companyPortfolioProject, filterReportProject, projectControlSheets, reportInputFields, reportProjects, reportScopes } from '../data/reportSeed';

describe('PM reporting dummy database', () => {
  it('provides four complete and uniquely identified projects', () => {
    expect(reportProjects).toHaveLength(4);
    expect(new Set(reportProjects.map((project) => project.id)).size).toBe(4);
    for (const project of reportProjects) {
      expect(project.gantt.length).toBeGreaterThan(8);
      expect(project.burndown.length).toBeGreaterThan(5);
      expect(project.evm.length).toBe(project.burndown.length);
      expect(project.budget.length).toBeGreaterThan(4);
      expect(project.resources.length).toBeGreaterThan(5);
      expect(project.risks.length).toBeGreaterThan(5);
      expect(project.milestoneTrends.length).toBeGreaterThan(20);
      expect(project.flowSnapshots.length).toBeGreaterThan(500);
    }
  });

  it('populates every mandatory report field group', () => {
    expect(Object.keys(reportInputFields)).toEqual(['gantt', 'burndown', 'evm', 'budget', 'resource', 'risk', 'progress', 'milestone', 'flow']);
    Object.values(reportInputFields).forEach((fields) => expect(fields.length).toBeGreaterThanOrEqual(2));
  });

  it('keeps cost and schedule indices finite for every project', () => {
    for (const project of reportProjects) {
      const latest = project.evm.at(-1)!;
      expect(Number.isFinite(latest.ev / latest.pv)).toBe(true);
      expect(Number.isFinite(latest.ev / latest.ac)).toBe(true);
      expect(latest.bac).toBeGreaterThan(0);
      expect(latest.pv).toBeGreaterThan(0);
      expect(latest.ev).toBeGreaterThan(0);
      expect(latest.ac).toBeGreaterThan(0);
    }
  });

  it('preserves cumulative-flow item identity across reporting dates', () => {
    for (const project of reportProjects) {
      const reportingDates = new Set(project.flowSnapshots.map((row) => row.reportingDate));
      const itemIds = new Set(project.flowSnapshots.map((row) => row.itemId));
      expect(reportingDates.size).toBeGreaterThan(5);
      expect(project.flowSnapshots).toHaveLength(reportingDates.size * itemIds.size);
    }
  });

  it('uses seven normalized control sheets with shared EPC keys', () => {
    expect(projectControlSheets).toHaveLength(7);
    for (const project of reportProjects) {
      expect(project.database.wbsSchedule.every((row) => row.projectId === project.id && Boolean(row.wbs) && Boolean(row.reportingDate))).toBe(true);
      expect(project.database.costEvm.every((row) => row.projectId === project.id && Boolean(row.wbsId) && Boolean(row.epcPhase) && Boolean(row.discipline))).toBe(true);
      expect(project.database.statusHistory.every((row) => row.projectId === project.id && Boolean(row.wbsId) && Boolean(row.reportingDate))).toBe(true);
      expect(project.database.milestoneHistory.every((row) => Boolean(row.previousForecastDate) && Boolean(row.forecastDate))).toBe(true);
    }
  });

  it('cross-filters every derived view from the shared discipline context', () => {
    const filtered = filterReportProject(reportProjects[0], 'Engineering', 'Piping');
    expect(filtered.gantt.every((row) => row.phase === 'Engineering' && row.discipline === 'Piping')).toBe(true);
    expect(filtered.database.costEvm.every((row) => row.epcPhase === 'Engineering' && row.discipline === 'Piping')).toBe(true);
    expect(filtered.flowSnapshots.every((row) => row.phase === 'Engineering' && row.discipline === 'Piping')).toBe(true);
  });

  it('consolidates all four projects into the same nine portfolio reports', () => {
    expect(reportScopes).toHaveLength(5);
    expect(reportScopes[0].id).toBe('ALL');
    expect(companyPortfolioProject.database.wbsSchedule.length).toBe(reportProjects.reduce((sum, project) => sum + project.database.wbsSchedule.length, 0));
    expect(companyPortfolioProject.database.costEvm.length).toBe(reportProjects.reduce((sum, project) => sum + project.database.costEvm.length, 0));
    expect(companyPortfolioProject.database.statusHistory.length).toBe(reportProjects.reduce((sum, project) => sum + project.database.statusHistory.length, 0));
    expect(companyPortfolioProject.gantt.every((row) => row.activityId.startsWith(`${row.projectId}-`))).toBe(true);
  });

  it('reconciles company finance values from project-level records', () => {
    const sum = (field: 'contractValue' | 'tenderValue' | 'invoiced' | 'cashCollected' | 'accountsReceivable') => reportProjects.reduce((total, project) => total + project.finance[field], 0);
    expect(companyPortfolioProject.finance.contractValue).toBe(sum('contractValue'));
    expect(companyPortfolioProject.finance.tenderValue).toBe(sum('tenderValue'));
    expect(companyPortfolioProject.finance.invoiced).toBe(sum('invoiced'));
    expect(companyPortfolioProject.finance.cashCollected).toBe(sum('cashCollected'));
    expect(companyPortfolioProject.finance.accountsReceivable).toBe(companyPortfolioProject.finance.invoiced - companyPortfolioProject.finance.cashCollected);
  });
});
