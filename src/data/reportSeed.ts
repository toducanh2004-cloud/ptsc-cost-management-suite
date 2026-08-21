export type ProjectPhase = 'Engineering' | 'Procurement' | 'Fabrication' | 'Loadout' | 'T&I / HUC';

export interface GanttActivity {
  projectId: string;
  wbs: string;
  parentWbs: string;
  activityId: string;
  activityName: string;
  phase: ProjectPhase;
  discipline: string;
  areaSystem: string;
  responsible: string;
  reportingDate: string;
  baselineStart: string;
  baselineFinish: string;
  forecastStart: string;
  forecastFinish: string;
  actualStart: string | null;
  actualFinish: string | null;
  duration: number;
  predecessor: string;
  progress: number;
}

export interface BurndownPoint { reportingDate: string; totalScope: number; completedScope: number; remainingScope: number; }
export interface EvmPoint { reportingDate: string; bac: number; pv: number; ev: number; ac: number; }
export interface BudgetPerformance { phase: string; budget: number; commitment: number; actualCost: number; forecastCost: number; }
export interface ResourceUtilization { projectId: string; reportingPeriod: string; resource: string; wbsId: string; phase: string; discipline: string; capacityMh: number; plannedMh: number; actualMh: number; forecastMh: number; location: string; }
export interface ProjectRisk { projectId: string; riskId: string; wbsId: string; phase: string; discipline: string; title: string; probability: number; impact: number; score: number; owner: string; mitigation: string; status: string; potentialCostExposure: number; potentialDelayDays: number; }
export interface MilestoneTrend { projectId: string; reportingDate: string; milestoneId: string; milestone: string; wbsId: string; phase: string; discipline: string; baselineDate: string; previousForecastDate: string; forecastDate: string; actualDate: string | null; responsible: string; critical: boolean; status: string; }
export type FlowStatus = 'Backlog' | 'Engineering Review' | 'Vendor' | 'Construction' | 'QA/QC' | 'Completed';
export interface FlowSnapshot { projectId: string; itemId: string; wbsId: string; phase: string; discipline: string; itemType: string; responsible: string; reportingDate: string; status: FlowStatus; }

export interface CostEvmRecord {
  projectId: string;
  reportingDate: string;
  wbsId: string;
  controlAccount: string;
  epcPhase: string;
  discipline: string;
  costCategory: string;
  budgetBac: number;
  plannedValuePv: number;
  earnedValueEv: number;
  actualCostAc: number;
  committedCost: number;
  forecastRemaining: number;
  etc: number;
  eac: number;
  varianceAtCompletion: number;
  currency: 'USD';
}

export interface DeliverableWorkflow {
  projectId: string;
  itemId: string;
  wbsId: string;
  epcPhase: string;
  discipline: string;
  areaSystem: string;
  itemType: string;
  description: string;
  responsible: string;
  plannedStart: string;
  plannedFinish: string;
  currentForecastFinish: string;
  actualFinish: string | null;
  weight: number;
  currentStatus: FlowStatus;
  reportingDate: string;
}

export interface ProjectControlsDatabase {
  wbsSchedule: GanttActivity[];
  costEvm: CostEvmRecord[];
  deliverableWorkflow: DeliverableWorkflow[];
  statusHistory: FlowSnapshot[];
  resource: ResourceUtilization[];
  riskRegister: ProjectRisk[];
  milestoneHistory: MilestoneTrend[];
}

export interface ProgressSummary {
  scheduleProgress: number;
  plannedProgress: number;
  costProgress: number;
  overallProgress: number;
  openTasks: number;
  overdueTasks: number;
  openRisks: number;
  criticalRisks: number;
  milestonesDue: number;
  milestonesOnTrack: number;
  phaseProgress: { phase: string; planned: number; actual: number }[];
}

export interface ProjectFinance {
  commercialStatus: 'Executing' | 'Bidding';
  contractValue: number;
  tenderValue: number;
  approvedChanges: number;
  invoiced: number;
  cashCollected: number;
  accountsReceivable: number;
  retention: number;
  unbilledRevenue: number;
  accountsPayable: number;
  accruals: number;
}

export interface ReportProjectData {
  id: string;
  name: string;
  shortName: string;
  client: string;
  scope: string;
  reportingDate: string;
  currency: 'USD';
  finance: ProjectFinance;
  database: ProjectControlsDatabase;
  gantt: GanttActivity[];
  burndown: BurndownPoint[];
  evm: EvmPoint[];
  budget: BudgetPerformance[];
  resources: ResourceUtilization[];
  risks: ProjectRisk[];
  progress: ProgressSummary;
  milestoneTrends: MilestoneTrend[];
  flowSnapshots: FlowSnapshot[];
}

const DAY = 86_400_000;
const iso = (value: Date) => value.toISOString().slice(0, 10);
const shiftDate = (date: string, days: number) => iso(new Date(new Date(`${date}T00:00:00Z`).getTime() + days * DAY));

const projectDefinitions = [
  { id: 'LDV', name: 'Lac Da Vang CPP', shortName: 'LDV CPP', client: 'NOC Energy', scope: 'EPCIC', reportingDate: '2026-08-10', factor: 1, progress: 58, slippage: 18, cost: 1.04, finance: { commercialStatus: 'Executing', contractValue: 428_000_000, tenderValue: 0, approvedChanges: 12_000_000, invoiced: 210_000_000, cashCollected: 195_000_000, accountsReceivable: 15_000_000, retention: 10_000_000, unbilledRevenue: 32_000_000, accountsPayable: 28_000_000, accruals: 12_000_000 } },
  { id: 'BB1', name: 'Block B — EPCI #1', shortName: 'Block B #1', client: 'Southern Gas JV', scope: 'EPCI', reportingDate: '2026-08-10', factor: .78, progress: 42, slippage: 9, cost: .97, finance: { commercialStatus: 'Executing', contractValue: 296_000_000, tenderValue: 0, approvedChanges: 5_000_000, invoiced: 108_000_000, cashCollected: 96_000_000, accountsReceivable: 12_000_000, retention: 6_000_000, unbilledRevenue: 24_000_000, accountsPayable: 19_000_000, accruals: 8_000_000 } },
  { id: 'BB2', name: 'Block B — EPCI #2', shortName: 'Block B #2', client: 'Southern Gas JV', scope: 'EPCI', reportingDate: '2026-08-10', factor: .64, progress: 24, slippage: 31, cost: 1.11, finance: { commercialStatus: 'Bidding', contractValue: 0, tenderValue: 238_000_000, approvedChanges: 0, invoiced: 0, cashCollected: 0, accountsReceivable: 0, retention: 0, unbilledRevenue: 0, accountsPayable: 2_000_000, accruals: 1_000_000 } },
  { id: 'STT', name: 'Su Tu Trang Phase 2B', shortName: 'STT 2B', client: 'Offshore Delta Co.', scope: 'EPCIC-BF', reportingDate: '2026-08-10', factor: .52, progress: 67, slippage: -4, cost: .93, finance: { commercialStatus: 'Bidding', contractValue: 0, tenderValue: 182_000_000, approvedChanges: 0, invoiced: 0, cashCollected: 0, accountsReceivable: 0, retention: 0, unbilledRevenue: 0, accountsPayable: 1_000_000, accruals: 500_000 } },
] as const;

const baseActivities: Array<[string, string, string, ProjectPhase, string, string, string]> = [
  ['1.1', 'ENG-100', 'Design basis & FEED validation', 'Engineering', '2026-01-05', '2026-02-13', ''],
  ['1.2', 'ENG-210', 'Detailed engineering — 60% model', 'Engineering', '2026-02-02', '2026-04-30', 'ENG-100'],
  ['1.3', 'ENG-320', 'IFC drawing release', 'Engineering', '2026-04-01', '2026-07-15', 'ENG-210'],
  ['2.1', 'PRO-110', 'Long lead equipment purchase orders', 'Procurement', '2026-02-16', '2026-05-29', 'ENG-100'],
  ['2.2', 'PRO-230', 'Vendor document & expediting', 'Procurement', '2026-05-04', '2026-10-30', 'PRO-110'],
  ['3.1', 'FAB-100', 'First steel & primary structure', 'Fabrication', '2026-04-20', '2026-08-28', 'ENG-210'],
  ['3.2', 'FAB-240', 'Module fabrication & assembly', 'Fabrication', '2026-07-06', '2027-01-29', 'FAB-100'],
  ['3.3', 'FAB-360', 'Mechanical completion', 'Fabrication', '2026-12-01', '2027-03-12', 'FAB-240'],
  ['4.1', 'LDO-100', 'Loadout readiness & weighing', 'Loadout', '2027-02-01', '2027-03-19', 'FAB-360'],
  ['5.1', 'TIH-100', 'Transportation & installation', 'T&I / HUC', '2027-03-22', '2027-05-14', 'LDO-100'],
  ['5.2', 'TIH-220', 'Hook-up & commissioning', 'T&I / HUC', '2027-05-17', '2027-08-20', 'TIH-100'],
];

const activityDisciplines = ['Process', 'Structural', 'Piping', 'Mechanical', 'Mechanical', 'Structural', 'Piping', 'Commissioning', 'Marine', 'Marine', 'Commissioning'];
const activityAreas = ['Topside', 'Topside', 'Utilities', 'Gas System', 'Vendor Packages', 'Yard / Topside', 'Topside Modules', 'Systems Completion', 'Loadout Quay', 'Offshore Field', 'Commissioning Systems'];
const makeGantt = (projectId: string, reportingDate: string, progress: number, slippage: number): GanttActivity[] => baseActivities.map((row, index) => {
  const [wbs, activityId, activityName, phase, baselineStart, baselineFinish, predecessor] = row;
  const startSlip = Math.round(slippage * Math.max(0, index - 1) / 10);
  const finishSlip = Math.round(slippage * (index + 2) / 8);
  const baselineDuration = Math.round((new Date(`${baselineFinish}T00:00:00Z`).getTime() - new Date(`${baselineStart}T00:00:00Z`).getTime()) / DAY) + 1;
  const activityProgress = Math.max(0, Math.min(100, progress + 52 - index * 13));
  return {
    projectId, wbs, parentWbs: wbs.split('.')[0], activityId, activityName, phase,
    discipline: activityDisciplines[index], areaSystem: activityAreas[index], responsible: `${phase} Manager`, reportingDate,
    baselineStart, baselineFinish,
    forecastStart: shiftDate(baselineStart, startSlip),
    forecastFinish: shiftDate(baselineFinish, finishSlip),
    actualStart: activityProgress > 0 ? shiftDate(baselineStart, index % 3 === 0 ? 2 : 0) : null,
    actualFinish: activityProgress === 100 ? shiftDate(baselineFinish, Math.min(finishSlip, 4)) : null,
    duration: baselineDuration + Math.max(0, finishSlip - startSlip),
    predecessor,
    progress: activityProgress,
  };
});

const reportingDates = ['2026-01-31', '2026-02-28', '2026-03-31', '2026-04-30', '2026-05-31', '2026-06-30', '2026-07-31', '2026-08-10'];

const makeBurndown = (factor: number, progress: number): BurndownPoint[] => {
  const totalScope = Math.round(1420 * factor);
  return reportingDates.map((reportingDate, index) => {
    const completionRatio = Math.min(progress / 100, (index / 7) * progress / 100);
    const completedScope = Math.round(totalScope * completionRatio);
    return { reportingDate, totalScope, completedScope, remainingScope: totalScope - completedScope };
  });
};

const costAccounts: Array<[string, string, string, string, number, number]> = [
  ['1.0', 'Project Management', 'Project Management', 'Project Controls', 38, .92],
  ['2.2', 'Engineering — Structural', 'Engineering', 'Structural', 33, .96],
  ['2.3', 'Engineering — Piping', 'Engineering', 'Piping', 12, .91],
  ['3.1', 'Procurement — Equipment', 'Procurement', 'Mechanical', 121, .94],
  ['3.2', 'Procurement — Piping Bulk', 'Procurement', 'Piping', 25, .87],
  ['4.1', 'Fabrication — Structure', 'Fabrication', 'Structural', 129, .88],
  ['4.4', 'Fabrication — Piping', 'Fabrication', 'Piping', 22, .83],
  ['7.0', 'Loadout & T&I', 'T&I / HUC', 'Marine', 31, .62],
  ['8.0', 'HUC', 'T&I / HUC', 'Commissioning', 17, .34],
];

const makeCostEvm = (projectId: string, factor: number, progress: number, slippage: number, cost: number): CostEvmRecord[] => reportingDates.flatMap((reportingDate, periodIndex) => costAccounts.map(([wbsId, controlAccount, epcPhase, discipline, base, commitmentRatio], accountIndex) => {
  const budgetBac = base * 1_000_000 * factor;
  const pvRatio = Math.min(.9, .06 + periodIndex * .105 - accountIndex * .008);
  const scheduleFactor = Math.max(.82, Math.min(1.08, 1 - slippage / 180));
  const earnedRatio = periodIndex === reportingDates.length - 1 ? Math.max(.02, Math.min(1, progress / 100 - accountIndex * .006)) : Math.max(.01, Math.min(progress / 100, pvRatio * scheduleFactor));
  const plannedValuePv = Math.round(budgetBac * pvRatio);
  const earnedValueEv = Math.round(budgetBac * earnedRatio);
  const actualCostAc = Math.round(earnedValueEv * cost);
  const eac = Math.round(budgetBac * cost);
  const committedCost = Math.round(budgetBac * commitmentRatio * ((periodIndex + 1) / reportingDates.length));
  const etc = Math.max(0, eac - actualCostAc);
  return {
    projectId, reportingDate, wbsId, controlAccount, epcPhase, discipline,
    costCategory: `${discipline} control account`, budgetBac, plannedValuePv, earnedValueEv, actualCostAc,
    committedCost, forecastRemaining: etc, etc, eac, varianceAtCompletion: budgetBac - eac, currency: 'USD',
  };
}));

export const aggregateEvm = (rows: CostEvmRecord[]): EvmPoint[] => [...new Set(rows.map((row) => row.reportingDate))].sort().map((reportingDate) => {
  const period = rows.filter((row) => row.reportingDate === reportingDate);
  return { reportingDate, bac: period.reduce((sum, row) => sum + row.budgetBac, 0), pv: period.reduce((sum, row) => sum + row.plannedValuePv, 0), ev: period.reduce((sum, row) => sum + row.earnedValueEv, 0), ac: period.reduce((sum, row) => sum + row.actualCostAc, 0) };
});

export const aggregateBudget = (rows: CostEvmRecord[]): BudgetPerformance[] => {
  const latestDate = [...new Set(rows.map((row) => row.reportingDate))].sort().at(-1);
  const grouped = new Map<string, BudgetPerformance>();
  rows.filter((row) => row.reportingDate === latestDate).forEach((row) => {
    const current = grouped.get(row.controlAccount) ?? { phase: row.controlAccount, budget: 0, commitment: 0, actualCost: 0, forecastCost: 0 };
    current.budget += row.budgetBac;
    current.commitment += row.committedCost;
    current.actualCost += row.actualCostAc;
    current.forecastCost += row.eac;
    grouped.set(row.controlAccount, current);
  });
  return [...grouped.values()];
};

const makeResources = (projectId: string, reportingPeriod: string, factor: number, progress: number): ResourceUtilization[] => [
  ['Process Engineering', 18_400, .98, 1.04], ['Structural Engineering', 22_600, 1.08, 1.12],
  ['Piping Engineering', 17_600, 1.03, 1.08], ['Procurement & Expediting', 15_200, .91, .87], ['Construction Management', 19_800, 1.15, 1.21],
  ['Yard Production', 58_000, .92, .96], ['QA/QC & Completion', 16_800, 1.04, 1.09],
  ['Marine & HUC', 12_500, .48, .32],
].map(([resource, capacity, planned, actual], index) => {
  const capacityMh = Math.round(Number(capacity) * factor);
  const maturity = .75 + progress / 400;
  const phases = ['Engineering', 'Engineering', 'Engineering', 'Procurement', 'Fabrication', 'Fabrication', 'Fabrication', 'T&I / HUC'];
  const disciplines = ['Process', 'Structural', 'Piping', 'Mechanical', 'Project Controls', 'Structural', 'Commissioning', 'Marine'];
  const plannedMh = Math.round(capacityMh * Number(planned) * maturity);
  const actualMh = Math.round(capacityMh * Number(actual) * maturity);
  return { projectId, reportingPeriod, resource: String(resource), wbsId: `${index + 2}.0`, phase: phases[index], discipline: disciplines[index], capacityMh, plannedMh, actualMh, forecastMh: Math.round(Math.max(plannedMh, actualMh) * 1.06), location: index < 3 ? 'Vung Tau Office' : 'Fabrication Yard' };
});

const riskTitles = [
  'Vendor document approval delay', 'Structural steel delivery exposure', 'Yard productivity below plan',
  'Heavy lift vessel window availability', 'Late design change from Client', 'Commissioning dossier backlog',
  'Subcontractor manpower shortfall', 'Foreign exchange movement',
];
const owners = ['Engineering Manager', 'Procurement Manager', 'Construction Manager', 'Marine Manager', 'Project Manager', 'Completion Manager', 'Site Manager', 'Cost Controller'];
const mitigations = [
  'Add weekly joint review and 48-hour comment closure lane.', 'Secure alternate mill slot and monitor shipping weekly.',
  'Deploy second shift and daily constraint removal meeting.', 'Hold backup vessel slot and freeze offshore sequence.',
  'Operate formal change gate with schedule/cost impact note.', 'Create system-based dossier sprint and daily burn target.',
  'Activate approved backup subcontractor and retention plan.', 'Lock critical purchase exposure through approved hedging plan.',
];
const makeRisks = (projectId: string, slippage: number, factor: number): ProjectRisk[] => riskTitles.map((title, index) => {
  const probability = Math.max(1, Math.min(5, 2 + ((index * 2 + Math.round(slippage / 10)) % 4)));
  const impact = Math.max(1, Math.min(5, 2 + ((index + Math.round(slippage / 15)) % 4)));
  const phases = ['Engineering', 'Procurement', 'Fabrication', 'T&I / HUC', 'Engineering', 'T&I / HUC', 'Fabrication', 'Project Management'];
  const disciplines = ['Piping', 'Mechanical', 'Structural', 'Marine', 'Process', 'Commissioning', 'QA/QC', 'Project Controls'];
  return { projectId, riskId: `RSK-${String(index + 1).padStart(3, '0')}`, wbsId: `${Math.min(8, index + 2)}.0`, phase: phases[index], discipline: disciplines[index], title, probability, impact, score: probability * impact, owner: owners[index], mitigation: mitigations[index], status: 'Open', potentialCostExposure: Math.round((.35 + index * .14) * 1_000_000 * factor), potentialDelayDays: Math.max(4, Math.round(slippage + index * 3)) };
});

const milestoneDefinitions: Array<[string, string, string]> = [
  ['60% Model Review', '2026-04-30', '2026-04-02'], ['IFC Release Complete', '2026-07-15', '2026-04-02'],
  ['First Steel', '2026-05-04', '2026-04-02'], ['Mechanical Completion', '2027-03-12', '2026-04-02'],
  ['Loadout', '2027-03-19', '2026-04-02'], ['Ready for Start-up', '2027-08-20', '2026-04-02'],
];
const trendDates = ['2026-04-02', '2026-05-01', '2026-06-01', '2026-07-01', '2026-08-01', '2026-08-10'];
const makeMilestones = (projectId: string, slippage: number): MilestoneTrend[] => milestoneDefinitions.flatMap(([milestone, baselineDate], milestoneIndex) => trendDates.map((reportingDate, reportIndex) => {
  const previousForecastDate = shiftDate(baselineDate, Math.round(slippage * (Math.max(0, reportIndex - 1) / 5) * (.65 + milestoneIndex * .09)));
  const forecastDate = shiftDate(baselineDate, Math.round(slippage * (reportIndex / 5) * (.65 + milestoneIndex * .09)));
  const phases = ['Engineering', 'Engineering', 'Fabrication', 'Fabrication', 'Loadout', 'T&I / HUC'];
  const disciplines = ['Process', 'Piping', 'Structural', 'Commissioning', 'Marine', 'Commissioning'];
  return { projectId, reportingDate, milestoneId: `MS-${String(milestoneIndex + 1).padStart(3, '0')}`, milestone, wbsId: `${Math.min(8, milestoneIndex + 2)}.0`, phase: phases[milestoneIndex], discipline: disciplines[milestoneIndex], baselineDate, previousForecastDate, forecastDate, actualDate: null, responsible: `${phases[milestoneIndex]} Manager`, critical: milestoneIndex >= 2, status: daysBetweenLocal(baselineDate, forecastDate) > 0 ? 'Delayed' : 'On Track' };
}));

const flowStatuses: FlowStatus[] = ['Backlog', 'Engineering Review', 'Vendor', 'Construction', 'QA/QC', 'Completed'];
const daysBetweenLocal = (from: string, to: string) => Math.round((new Date(`${to}T00:00:00Z`).getTime() - new Date(`${from}T00:00:00Z`).getTime()) / DAY);
const makeFlow = (projectId: string, progress: number): FlowSnapshot[] => {
  const itemCount = 96;
  return reportingDates.flatMap((reportingDate, reportIndex) => Array.from({ length: itemCount }, (_, itemIndex) => {
    const maturity = reportIndex * 10 + progress / 8 - itemIndex * .72;
    const statusIndex = Math.max(0, Math.min(5, Math.floor(maturity / 12)));
    const phases = ['Engineering', 'Procurement', 'Fabrication', 'T&I / HUC'];
    const disciplines = ['Process', 'Structural', 'Piping', 'Mechanical', 'Electrical', 'Instrument', 'QA/QC', 'Commissioning'];
    const phase = phases[itemIndex % phases.length];
    const discipline = disciplines[(Math.floor(itemIndex / phases.length) + itemIndex) % disciplines.length];
    return { projectId, itemId: `WI-${String(itemIndex + 1).padStart(3, '0')}`, wbsId: `${2 + (itemIndex % 7)}.${1 + (itemIndex % 5)}`, phase, discipline, itemType: itemIndex % 3 === 0 ? 'Drawing' : itemIndex % 3 === 1 ? 'Vendor Document' : 'Workpack', responsible: `${discipline} Lead`, reportingDate, status: flowStatuses[statusIndex] };
  }));
};

const buildProject = (definition: typeof projectDefinitions[number]): ReportProjectData => {
  const gantt = makeGantt(definition.id, definition.reportingDate, definition.progress, definition.slippage);
  const costEvm = makeCostEvm(definition.id, definition.factor, definition.progress, definition.slippage, definition.cost);
  const evm = aggregateEvm(costEvm);
  const latest = evm.at(-1)!;
  const budget = aggregateBudget(costEvm);
  const resources = makeResources(definition.id, definition.reportingDate, definition.factor, definition.progress);
  const risks = makeRisks(definition.id, definition.slippage, definition.factor);
  const milestoneTrends = makeMilestones(definition.id, definition.slippage);
  const flowSnapshots = makeFlow(definition.id, definition.progress);
  const latestFlow = flowSnapshots.filter((row) => row.reportingDate === reportingDates.at(-1));
  const deliverableWorkflow: DeliverableWorkflow[] = latestFlow.map((row, index) => ({
    projectId: definition.id, itemId: row.itemId, wbsId: row.wbsId, epcPhase: row.phase, discipline: row.discipline,
    areaSystem: index % 2 ? 'Topside' : 'Utilities', itemType: row.itemType, description: `${row.discipline} ${row.itemType.toLowerCase()} ${index + 1}`,
    responsible: row.responsible, plannedStart: shiftDate(definition.reportingDate, -150 + index % 45), plannedFinish: shiftDate(definition.reportingDate, -45 + index % 90),
    currentForecastFinish: shiftDate(definition.reportingDate, -25 + index % 100), actualFinish: row.status === 'Completed' ? shiftDate(definition.reportingDate, -index % 18) : null,
    weight: 1, currentStatus: row.status, reportingDate: definition.reportingDate,
  }));
  const burndown = reportingDates.map((reportingDate) => {
    const snapshot = flowSnapshots.filter((row) => row.reportingDate === reportingDate);
    const completedScope = snapshot.filter((row) => row.status === 'Completed').length;
    return { reportingDate, totalScope: snapshot.length, completedScope, remainingScope: snapshot.length - completedScope };
  });
  const criticalRisks = risks.filter((risk) => risk.score >= 15).length;
  const database: ProjectControlsDatabase = { wbsSchedule: gantt, costEvm, deliverableWorkflow, statusHistory: flowSnapshots, resource: resources, riskRegister: risks, milestoneHistory: milestoneTrends };
  return {
    id: definition.id,
    name: definition.name,
    shortName: definition.shortName,
    client: definition.client,
    scope: definition.scope,
    reportingDate: definition.reportingDate,
    currency: 'USD',
    finance: definition.finance,
    database,
    gantt,
    burndown,
    evm,
    budget,
    resources,
    risks,
    progress: {
      scheduleProgress: Math.round(latest.ev / latest.pv * 100),
      plannedProgress: Math.round(latest.pv / latest.bac * 100),
      costProgress: Math.round(latest.ac / latest.bac * 100),
      overallProgress: definition.progress,
      openTasks: 84 + Math.round(definition.factor * 44),
      overdueTasks: Math.max(3, Math.round(5 + definition.slippage / 2)),
      openRisks: risks.length,
      criticalRisks,
      milestonesDue: 6,
      milestonesOnTrack: definition.slippage <= 0 ? 6 : definition.slippage < 15 ? 4 : 2,
      phaseProgress: [
        { phase: 'Engineering', planned: Math.min(100, definition.progress + 34), actual: Math.min(100, definition.progress + 27 - Math.max(0, definition.slippage / 4)) },
        { phase: 'Procurement', planned: Math.min(100, definition.progress + 17), actual: Math.min(100, definition.progress + 10 - Math.max(0, definition.slippage / 5)) },
        { phase: 'Fabrication', planned: Math.max(8, definition.progress - 6), actual: Math.max(4, definition.progress - 12 - Math.max(0, definition.slippage / 6)) },
        { phase: 'T&I / HUC', planned: Math.max(0, definition.progress - 48), actual: Math.max(0, definition.progress - 53) },
      ],
    },
    milestoneTrends,
    flowSnapshots,
  };
};

export const reportProjects: ReportProjectData[] = projectDefinitions.map(buildProject);

export const projectControlSheets = [
  { id: 'wbsSchedule', name: 'WBS_SCHEDULE', purpose: 'Baseline, forecast, actual and critical path' },
  { id: 'costEvm', name: 'COST_EVM', purpose: 'BAC, PV, EV, AC, commitment, ETC and EAC' },
  { id: 'deliverableWorkflow', name: 'DELIVERABLE_WORKFLOW', purpose: 'Deliverables and current execution status' },
  { id: 'statusHistory', name: 'STATUS_HISTORY', purpose: 'Item status snapshot by reporting cut-off' },
  { id: 'resource', name: 'RESOURCE', purpose: 'Capacity, planned, actual and forecast MH' },
  { id: 'riskRegister', name: 'RISK_REGISTER', purpose: 'Risk score, owner, exposure and mitigation' },
  { id: 'milestoneHistory', name: 'MILESTONE_HISTORY', purpose: 'Historic baseline, previous and current forecasts' },
] as const;

export const reportPhaseFilters = ['All phases', 'Engineering', 'Procurement', 'Fabrication', 'Loadout', 'T&I / HUC'] as const;
export const reportDisciplineFilters = ['All disciplines', 'Process', 'Structural', 'Piping', 'Mechanical', 'Commissioning', 'Marine'] as const;

export const filterReportProject = (project: ReportProjectData, phase: string, discipline: string): ReportProjectData => {
  const phaseMatch = (value: string) => phase === 'All phases' || value === phase || (phase === 'Loadout' && value === 'Loadout & T&I');
  const disciplineMatch = (value: string) => discipline === 'All disciplines' || value === discipline;
  const gantt = project.database.wbsSchedule.filter((row) => phaseMatch(row.phase) && disciplineMatch(row.discipline));
  const costEvm = project.database.costEvm.filter((row) => phaseMatch(row.epcPhase) && disciplineMatch(row.discipline));
  const resources = project.database.resource.filter((row) => phaseMatch(row.phase) && disciplineMatch(row.discipline));
  const risks = project.database.riskRegister.filter((row) => phaseMatch(row.phase) && disciplineMatch(row.discipline));
  const milestoneTrends = project.database.milestoneHistory.filter((row) => phaseMatch(row.phase) && disciplineMatch(row.discipline));
  const flowSnapshots = project.database.statusHistory.filter((row) => phaseMatch(row.phase) && disciplineMatch(row.discipline));
  const deliverableWorkflow = project.database.deliverableWorkflow.filter((row) => phaseMatch(row.epcPhase) && disciplineMatch(row.discipline));
  const evm = aggregateEvm(costEvm);
  const budget = aggregateBudget(costEvm);
  const dates = [...new Set(flowSnapshots.map((row) => row.reportingDate))];
  const burndown = dates.map((reportingDate) => {
    const snapshot = flowSnapshots.filter((row) => row.reportingDate === reportingDate);
    const completedScope = snapshot.filter((row) => row.status === 'Completed').length;
    return { reportingDate, totalScope: snapshot.length, completedScope, remainingScope: snapshot.length - completedScope };
  });
  const statusWeight: Record<FlowStatus, number> = { Backlog: 0, 'Engineering Review': .25, Vendor: .42, Construction: .62, 'QA/QC': .82, Completed: 1 };
  const latestDate = dates.at(-1);
  const latestFlow = flowSnapshots.filter((row) => row.reportingDate === latestDate);
  const overallProgress = latestFlow.length ? Math.round(latestFlow.reduce((sum, row) => sum + statusWeight[row.status], 0) / latestFlow.length * 100) : 0;
  const latestEvm = evm.at(-1);
  const latestMilestoneDate = [...new Set(milestoneTrends.map((row) => row.reportingDate))].at(-1);
  const latestMilestones = milestoneTrends.filter((row) => row.reportingDate === latestMilestoneDate);
  const criticalRisks = risks.filter((risk) => risk.score >= 15).length;
  const progress: ProgressSummary = {
    scheduleProgress: latestEvm?.pv ? Math.round(latestEvm.ev / latestEvm.pv * 100) : 0,
    plannedProgress: latestEvm?.bac ? Math.round(latestEvm.pv / latestEvm.bac * 100) : 0,
    costProgress: latestEvm?.bac ? Math.round(latestEvm.ac / latestEvm.bac * 100) : 0,
    overallProgress,
    openTasks: latestFlow.filter((row) => row.status !== 'Completed').length,
    overdueTasks: latestFlow.filter((row) => row.status === 'Engineering Review' || row.status === 'QA/QC').length,
    openRisks: risks.length,
    criticalRisks,
    milestonesDue: latestMilestones.length,
    milestonesOnTrack: latestMilestones.filter((row) => row.status === 'On Track').length,
    phaseProgress: phase === 'All phases' ? project.progress.phaseProgress : [{ phase, planned: latestEvm?.bac ? latestEvm.pv / latestEvm.bac * 100 : 0, actual: overallProgress }],
  };
  return {
    ...project,
    database: { wbsSchedule: gantt, costEvm, deliverableWorkflow, statusHistory: flowSnapshots, resource: resources, riskRegister: risks, milestoneHistory: milestoneTrends },
    gantt, burndown, evm, budget, resources, risks, progress, milestoneTrends, flowSnapshots,
  };
};

const sumFinance = (field: keyof Omit<ProjectFinance, 'commercialStatus'>) => reportProjects.reduce((sum, project) => sum + project.finance[field], 0);
const portfolioPhaseProgress = ['Engineering', 'Procurement', 'Fabrication', 'T&I / HUC'].map((phase) => {
  const weighted = reportProjects.map((project) => {
    const phaseRow = project.progress.phaseProgress.find((row) => row.phase === phase);
    const weight = project.evm.at(-1)?.bac ?? 0;
    return { phaseRow, weight };
  });
  const totalWeight = weighted.reduce((sum, item) => sum + item.weight, 0);
  return {
    phase,
    planned: totalWeight ? weighted.reduce((sum, item) => sum + (item.phaseRow?.planned ?? 0) * item.weight, 0) / totalWeight : 0,
    actual: totalWeight ? weighted.reduce((sum, item) => sum + (item.phaseRow?.actual ?? 0) * item.weight, 0) / totalWeight : 0,
  };
});

const companyDatabase: ProjectControlsDatabase = {
  wbsSchedule: reportProjects.flatMap((project) => project.database.wbsSchedule.map((row) => ({ ...row, wbs: `${project.id}/${row.wbs}`, parentWbs: `${project.id}/${row.parentWbs}`, activityId: `${project.id}-${row.activityId}`, activityName: `${project.shortName} · ${row.activityName}`, predecessor: row.predecessor ? `${project.id}-${row.predecessor}` : '' }))),
  costEvm: reportProjects.flatMap((project) => project.database.costEvm),
  deliverableWorkflow: reportProjects.flatMap((project) => project.database.deliverableWorkflow.map((row) => ({ ...row, itemId: `${project.id}-${row.itemId}` }))),
  statusHistory: reportProjects.flatMap((project) => project.database.statusHistory.map((row) => ({ ...row, itemId: `${project.id}-${row.itemId}` }))),
  resource: reportProjects.flatMap((project) => project.database.resource.map((row) => ({ ...row, resource: `${project.shortName} · ${row.resource}` }))),
  riskRegister: reportProjects.flatMap((project) => project.database.riskRegister.map((row) => ({ ...row, riskId: `${project.id}-${row.riskId}` }))),
  milestoneHistory: reportProjects.flatMap((project) => project.database.milestoneHistory.map((row) => ({ ...row, milestoneId: `${project.id}-${row.milestoneId}`, milestone: `${project.shortName} · ${row.milestone}` }))),
};

const companyPortfolioBase: ReportProjectData = {
  id: 'ALL',
  name: 'PTSC M&C — All Company Projects',
  shortName: 'All company projects',
  client: 'All clients',
  scope: 'Enterprise EPC portfolio',
  reportingDate: reportingDates.at(-1)!,
  currency: 'USD',
  finance: {
    commercialStatus: 'Executing',
    contractValue: sumFinance('contractValue'),
    tenderValue: sumFinance('tenderValue'),
    approvedChanges: sumFinance('approvedChanges'),
    invoiced: sumFinance('invoiced'),
    cashCollected: sumFinance('cashCollected'),
    accountsReceivable: sumFinance('accountsReceivable'),
    retention: sumFinance('retention'),
    unbilledRevenue: sumFinance('unbilledRevenue'),
    accountsPayable: sumFinance('accountsPayable'),
    accruals: sumFinance('accruals'),
  },
  database: companyDatabase,
  gantt: [], burndown: [], evm: [], budget: [], resources: [], risks: [], milestoneTrends: [], flowSnapshots: [],
  progress: { scheduleProgress: 0, plannedProgress: 0, costProgress: 0, overallProgress: 0, openTasks: 0, overdueTasks: 0, openRisks: 0, criticalRisks: 0, milestonesDue: 0, milestonesOnTrack: 0, phaseProgress: portfolioPhaseProgress },
};

export const companyPortfolioProject = filterReportProject(companyPortfolioBase, 'All phases', 'All disciplines');
export const reportScopes: ReportProjectData[] = [companyPortfolioProject, ...reportProjects];

export interface ImportedProjectMetadata {
  id: string;
  name: string;
  shortName: string;
  client: string;
  scope: string;
  reportingDate: string;
  currency: 'USD';
  finance: ProjectFinance;
}

const importedStatusWeight: Record<FlowStatus, number> = { Backlog: 0, 'Engineering Review': .25, Vendor: .42, Construction: .62, 'QA/QC': .82, Completed: 1 };

export const buildReportProjectFromDatabase = (metadata: ImportedProjectMetadata, database: ProjectControlsDatabase): ReportProjectData => {
  const phases = [...new Set([
    ...database.wbsSchedule.map((row) => row.phase),
    ...database.costEvm.map((row) => row.epcPhase),
    ...database.statusHistory.map((row) => row.phase),
  ])].filter(Boolean);
  const phaseProgress = phases.map((phase) => {
    const phaseCost = aggregateEvm(database.costEvm.filter((row) => row.epcPhase === phase)).at(-1);
    const phaseFlowRows = database.statusHistory.filter((row) => row.phase === phase);
    const latestFlowDate = [...new Set(phaseFlowRows.map((row) => row.reportingDate))].sort().at(-1);
    const latestFlow = phaseFlowRows.filter((row) => row.reportingDate === latestFlowDate);
    return {
      phase,
      planned: phaseCost?.bac ? phaseCost.pv / phaseCost.bac * 100 : 0,
      actual: latestFlow.length ? latestFlow.reduce((sum, row) => sum + importedStatusWeight[row.status], 0) / latestFlow.length * 100 : 0,
    };
  });
  const base: ReportProjectData = {
    ...metadata,
    database,
    gantt: database.wbsSchedule,
    burndown: [],
    evm: aggregateEvm(database.costEvm),
    budget: aggregateBudget(database.costEvm),
    resources: database.resource,
    risks: database.riskRegister,
    milestoneTrends: database.milestoneHistory,
    flowSnapshots: database.statusHistory,
    progress: {
      scheduleProgress: 0, plannedProgress: 0, costProgress: 0, overallProgress: 0,
      openTasks: 0, overdueTasks: 0, openRisks: 0, criticalRisks: 0,
      milestonesDue: 0, milestonesOnTrack: 0, phaseProgress,
    },
  };
  return filterReportProject(base, 'All phases', 'All disciplines');
};

export const buildReportScopesFromProjects = (projects: ReportProjectData[]): ReportProjectData[] => {
  const sumFinance = (field: keyof Omit<ProjectFinance, 'commercialStatus'>) => projects.reduce((sum, project) => sum + project.finance[field], 0);
  const portfolioPhaseProgress = ['Engineering', 'Procurement', 'Fabrication', 'Loadout', 'T&I / HUC'].map((phase) => {
    const weighted = projects.map((project) => ({
      phaseRow: project.progress.phaseProgress.find((row) => row.phase === phase),
      weight: project.evm.at(-1)?.bac ?? 0,
    }));
    const totalWeight = weighted.reduce((sum, item) => sum + item.weight, 0);
    return {
      phase,
      planned: totalWeight ? weighted.reduce((sum, item) => sum + (item.phaseRow?.planned ?? 0) * item.weight, 0) / totalWeight : 0,
      actual: totalWeight ? weighted.reduce((sum, item) => sum + (item.phaseRow?.actual ?? 0) * item.weight, 0) / totalWeight : 0,
    };
  });
  const companyDatabase: ProjectControlsDatabase = {
    wbsSchedule: projects.flatMap((project) => project.database.wbsSchedule.map((row) => ({ ...row, wbs: `${project.id}/${row.wbs}`, parentWbs: `${project.id}/${row.parentWbs}`, activityId: `${project.id}-${row.activityId}`, activityName: `${project.shortName} · ${row.activityName}`, predecessor: row.predecessor ? `${project.id}-${row.predecessor}` : '' }))),
    costEvm: projects.flatMap((project) => project.database.costEvm),
    deliverableWorkflow: projects.flatMap((project) => project.database.deliverableWorkflow.map((row) => ({ ...row, itemId: `${project.id}-${row.itemId}` }))),
    statusHistory: projects.flatMap((project) => project.database.statusHistory.map((row) => ({ ...row, itemId: `${project.id}-${row.itemId}` }))),
    resource: projects.flatMap((project) => project.database.resource.map((row) => ({ ...row, resource: `${project.shortName} · ${row.resource}` }))),
    riskRegister: projects.flatMap((project) => project.database.riskRegister.map((row) => ({ ...row, riskId: `${project.id}-${row.riskId}` }))),
    milestoneHistory: projects.flatMap((project) => project.database.milestoneHistory.map((row) => ({ ...row, milestoneId: `${project.id}-${row.milestoneId}`, milestone: `${project.shortName} · ${row.milestone}` }))),
  };
  const reportingDate = projects.map((project) => project.reportingDate).sort().at(-1) ?? new Date().toISOString().slice(0, 10);
  const companyPortfolioBase: ReportProjectData = {
    id: 'ALL',
    name: 'PTSC M&C — All Company Projects',
    shortName: 'All company projects',
    client: 'All clients',
    scope: 'Enterprise EPC portfolio',
    reportingDate,
    currency: 'USD',
    finance: {
      commercialStatus: 'Executing',
      contractValue: sumFinance('contractValue'), tenderValue: sumFinance('tenderValue'), approvedChanges: sumFinance('approvedChanges'),
      invoiced: sumFinance('invoiced'), cashCollected: sumFinance('cashCollected'), accountsReceivable: sumFinance('accountsReceivable'),
      retention: sumFinance('retention'), unbilledRevenue: sumFinance('unbilledRevenue'), accountsPayable: sumFinance('accountsPayable'), accruals: sumFinance('accruals'),
    },
    database: companyDatabase,
    gantt: [], burndown: [], evm: [], budget: [], resources: [], risks: [], milestoneTrends: [], flowSnapshots: [],
    progress: { scheduleProgress: 0, plannedProgress: 0, costProgress: 0, overallProgress: 0, openTasks: 0, overdueTasks: 0, openRisks: 0, criticalRisks: 0, milestonesDue: 0, milestonesOnTrack: 0, phaseProgress: portfolioPhaseProgress },
  };
  return [filterReportProject(companyPortfolioBase, 'All phases', 'All disciplines'), ...projects];
};

export const reportInputFields = {
  gantt: ['WBS', 'Activity ID', 'Start/Finish Baseline', 'Forecast', 'Actual', 'Duration', 'Predecessor', '% Progress'],
  burndown: ['Reporting Date', 'Total Scope', 'Completed Scope', 'Remaining Scope'],
  evm: ['BAC', 'PV', 'EV', 'AC theo thời gian'],
  budget: ['Budget', 'Commitment', 'Actual Cost', 'Forecast Cost'],
  resource: ['Resource', 'Capacity MH', 'Planned MH', 'Actual MH'],
  risk: ['Risk ID', 'Probability', 'Impact', 'Score', 'Owner', 'Mitigation'],
  progress: ['Schedule', 'Cost', 'Progress', 'Tasks', 'Risks', 'Milestones'],
  milestone: ['Reporting Date', 'Milestone Forecast Date lịch sử'],
  flow: ['Item ID', 'Reporting Date', 'Status'],
} as const;
