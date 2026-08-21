import * as XLSX from 'xlsx';
import {
  buildReportProjectFromDatabase, buildReportScopesFromProjects,
  type CostEvmRecord, type DeliverableWorkflow, type FlowSnapshot, type FlowStatus,
  type GanttActivity, type ImportedProjectMetadata, type MilestoneTrend, type ProjectControlsDatabase,
  type ProjectPhase, type ProjectRisk, type ReportProjectData, type ResourceUtilization,
} from '../data/reportSeed';

type RawRow = Record<string, unknown>;

const REQUIRED_SHEETS = {
  WBS_SCHEDULE: ['Project_ID', 'Project_Name', 'WBS_ID', 'EPC_Phase', 'Discipline', 'Activity_ID', 'Activity_Name', 'Baseline_Start', 'Baseline_Finish', 'Current_Start', 'Current_Finish', 'Physical_Progress_Pct', 'Reporting_Date'],
  COST_EVM: ['Project_ID', 'Reporting_Date', 'WBS_ID', 'Control_Account', 'EPC_Phase', 'Discipline', 'Budget_BAC', 'Planned_Value_PV', 'Earned_Value_EV', 'Actual_Cost_AC', 'Committed_Cost', 'Forecast_Remaining', 'Currency', 'Commercial_Status'],
  DELIVERABLE_WORKFLOW: ['Project_ID', 'Item_ID', 'WBS_ID', 'EPC_Phase', 'Discipline', 'Item_Type', 'Description', 'Responsible', 'Planned_Start', 'Planned_Finish', 'Current_Forecast_Finish', 'Weight_Pct', 'Current_Status', 'Reporting_Date'],
  STATUS_HISTORY: ['Project_ID', 'Item_ID', 'WBS_ID', 'EPC_Phase', 'Discipline', 'Item_Type', 'Responsible', 'Reporting_Date', 'Status'],
  RESOURCE: ['Project_ID', 'Reporting_Period', 'Resource_ID', 'Resource_Name', 'Discipline', 'Location', 'WBS_ID', 'EPC_Phase', 'Available_MH', 'Planned_MH', 'Actual_MH', 'Forecast_MH'],
  RISK_REGISTER: ['Project_ID', 'Risk_ID', 'WBS_ID', 'EPC_Phase', 'Discipline', 'Risk_Description', 'Probability_1_5', 'Cost_Impact_1_5', 'Schedule_Impact_1_5', 'Risk_Owner', 'Mitigation_Action', 'Status', 'Potential_Cost_Exposure', 'Potential_Delay_Days'],
  MILESTONE_HISTORY: ['Project_ID', 'Reporting_Date', 'Milestone_ID', 'Milestone_Name', 'WBS_ID', 'EPC_Phase', 'Discipline', 'Baseline_Date', 'Previous_Forecast_Date', 'Current_Forecast_Date', 'Responsible', 'Critical_YN'],
} as const;

export type ProjectControlSheetName = keyof typeof REQUIRED_SHEETS;

export interface WorkbookImportResult {
  scopes: ReportProjectData[];
  projects: ReportProjectData[];
  rowCounts: Record<ProjectControlSheetName, number>;
  warnings: string[];
  ignoredSheets: string[];
}

export class WorkbookValidationError extends Error {
  details: string[];

  constructor(details: string[]) {
    super(details.join(' '));
    this.name = 'WorkbookValidationError';
    this.details = details;
  }
}

const text = (value: unknown) => value == null ? '' : String(value).trim();
const numberValue = (value: unknown) => {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  const source = text(value);
  const negative = /^\(.*\)$/.test(source);
  const normalized = source.replace(/[$,%()\s]/g, '').replaceAll(',', '');
  if (!normalized) return 0;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? (negative ? -parsed : parsed) : 0;
};
const percentValue = (value: unknown) => {
  const parsed = numberValue(value);
  return Math.abs(parsed) <= 1 ? parsed * 100 : parsed;
};
const dateValue = (value: unknown) => {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`;
  if (typeof value === 'number') {
    const parsed = XLSX.SSF.parse_date_code(value);
    if (parsed) return `${parsed.y}-${String(parsed.m).padStart(2, '0')}-${String(parsed.d).padStart(2, '0')}`;
  }
  const normalized = text(value);
  if (!normalized) return '';
  const isoMatch = normalized.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? '' : parsed.toISOString().slice(0, 10);
};
const daysBetween = (from: string, to: string) => from && to ? Math.round((new Date(`${to}T00:00:00Z`).getTime() - new Date(`${from}T00:00:00Z`).getTime()) / 86_400_000) : 0;
const latest = (values: string[]) => values.filter(Boolean).sort().at(-1) ?? '';
const boolValue = (value: unknown) => ['Y', 'YES', 'TRUE', '1'].includes(text(value).toUpperCase());

const flowStatus = (value: unknown): FlowStatus => {
  const normalized = text(value).toLowerCase();
  const match = (['Backlog', 'Engineering Review', 'Vendor', 'Construction', 'QA/QC', 'Completed'] as FlowStatus[]).find((status) => status.toLowerCase() === normalized);
  return match ?? 'Backlog';
};

const readSheet = (workbook: XLSX.WorkBook, name: ProjectControlSheetName) => {
  const sheet = workbook.Sheets[name];
  if (!sheet) return { rows: [] as RawRow[], headers: [] as string[], headerRow: -1 };
  const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: '', raw: true });
  const headerRow = matrix.findIndex((row) => text(row[0]) === 'Project_ID');
  if (headerRow < 0) return { rows: [] as RawRow[], headers: [] as string[], headerRow };
  const headers = matrix[headerRow].map(text).filter(Boolean);
  const rows = XLSX.utils.sheet_to_json<RawRow>(sheet, { range: headerRow, defval: null, raw: false, dateNF: 'yyyy-mm-dd' }).filter((row) => text(row.Project_ID));
  return { rows, headers, headerRow };
};

const duplicateCount = (rows: RawRow[], key: (row: RawRow) => string) => {
  const seen = new Set<string>();
  let duplicates = 0;
  rows.forEach((row) => {
    const value = key(row);
    if (seen.has(value)) duplicates += 1;
    seen.add(value);
  });
  return duplicates;
};

export const parseProjectControlsWorkbook = (source: ArrayBuffer | Uint8Array): WorkbookImportResult => {
  const bytes = source instanceof Uint8Array ? source : new Uint8Array(source);
  const workbook = XLSX.read(bytes, { type: 'array', cellDates: true });
  const errors: string[] = [];
  const warnings: string[] = [];
  const parsedSheets = {} as Record<ProjectControlSheetName, ReturnType<typeof readSheet>>;

  (Object.keys(REQUIRED_SHEETS) as ProjectControlSheetName[]).forEach((name) => {
    const parsed = readSheet(workbook, name);
    parsedSheets[name] = parsed;
    if (!workbook.Sheets[name]) {
      errors.push(`Missing sheet ${name}.`);
      return;
    }
    if (parsed.headerRow < 0) {
      errors.push(`${name}: cannot find the Project_ID header row.`);
      return;
    }
    const missing = REQUIRED_SHEETS[name].filter((header) => !parsed.headers.includes(header));
    if (missing.length) errors.push(`${name}: missing columns ${missing.join(', ')}.`);
    if (!parsed.rows.length) warnings.push(`${name} contains no project rows.`);
  });
  if (errors.length) throw new WorkbookValidationError(errors);

  const rowCounts = Object.fromEntries((Object.keys(REQUIRED_SHEETS) as ProjectControlSheetName[]).map((name) => [name, parsedSheets[name].rows.length])) as Record<ProjectControlSheetName, number>;
  const ignoredSheets = workbook.SheetNames.filter((name) => !(name in REQUIRED_SHEETS));
  if (ignoredSheets.length) warnings.push(`Ignored non-schema sheets: ${ignoredSheets.join(', ')}.`);

  const duplicateChecks: Array<[ProjectControlSheetName, (row: RawRow) => string]> = [
    ['WBS_SCHEDULE', (row) => `${text(row.Project_ID)}|${text(row.Activity_ID)}`],
    ['COST_EVM', (row) => `${text(row.Project_ID)}|${dateValue(row.Reporting_Date)}|${text(row.WBS_ID)}|${text(row.Control_Account)}`],
    ['STATUS_HISTORY', (row) => `${text(row.Project_ID)}|${text(row.Item_ID)}|${dateValue(row.Reporting_Date)}`],
    ['MILESTONE_HISTORY', (row) => `${text(row.Project_ID)}|${text(row.Milestone_ID)}|${dateValue(row.Reporting_Date)}`],
  ];
  duplicateChecks.forEach(([name, key]) => {
    const duplicates = duplicateCount(parsedSheets[name].rows, key);
    if (duplicates) warnings.push(`${name}: ${duplicates} duplicate business keys were retained.`);
  });

  const projectIds = [...new Set((Object.keys(REQUIRED_SHEETS) as ProjectControlSheetName[]).flatMap((name) => parsedSheets[name].rows.map((row) => text(row.Project_ID))).filter(Boolean))].sort();
  if (!projectIds.length) throw new WorkbookValidationError(['No Project_ID values were found in the seven input sheets.']);

  const projects = projectIds.map((projectId) => {
    const rowsFor = (name: ProjectControlSheetName) => parsedSheets[name].rows.filter((row) => text(row.Project_ID) === projectId);
    const wbsInput = rowsFor('WBS_SCHEDULE');
    const costInput = rowsFor('COST_EVM');
    const deliverableInput = rowsFor('DELIVERABLE_WORKFLOW');
    const statusInput = rowsFor('STATUS_HISTORY');
    const resourceInput = rowsFor('RESOURCE');
    const riskInput = rowsFor('RISK_REGISTER');
    const milestoneInput = rowsFor('MILESTONE_HISTORY');
    const metadataRow = wbsInput[0] ?? costInput[0] ?? {};
    const reportingDate = latest([
      ...wbsInput.map((row) => dateValue(row.Reporting_Date)),
      ...costInput.map((row) => dateValue(row.Reporting_Date)),
      ...statusInput.map((row) => dateValue(row.Reporting_Date)),
      ...resourceInput.map((row) => dateValue(row.Reporting_Period)),
      ...milestoneInput.map((row) => dateValue(row.Reporting_Date)),
    ]);
    const latestCostDate = latest(costInput.map((row) => dateValue(row.Reporting_Date)));
    const financeRow = costInput.find((row) => dateValue(row.Reporting_Date) === latestCostDate) ?? costInput[0] ?? {};

    const wbsSchedule: GanttActivity[] = wbsInput.map((row) => {
      const baselineStart = dateValue(row.Baseline_Start);
      const baselineFinish = dateValue(row.Baseline_Finish);
      const forecastStart = dateValue(row.Current_Start) || baselineStart;
      const forecastFinish = dateValue(row.Current_Finish) || baselineFinish;
      return {
        projectId,
        wbs: text(row.WBS_ID), parentWbs: text(row.Parent_WBS_ID), activityId: text(row.Activity_ID), activityName: text(row.Activity_Name),
        phase: text(row.EPC_Phase) as ProjectPhase, discipline: text(row.Discipline), areaSystem: text(row.Area_System), responsible: text(row.Responsible),
        reportingDate: dateValue(row.Reporting_Date) || reportingDate, baselineStart, baselineFinish, forecastStart, forecastFinish,
        actualStart: dateValue(row.Actual_Start) || null, actualFinish: dateValue(row.Actual_Finish) || null,
        duration: numberValue(row.Duration_Days) || daysBetween(forecastStart, forecastFinish) + 1,
        predecessor: text(row.Predecessor_ID), progress: percentValue(row.Physical_Progress_Pct),
      };
    });
    const costEvm: CostEvmRecord[] = costInput.map((row) => {
      const actual = numberValue(row.Actual_Cost_AC);
      const forecastRemaining = numberValue(row.Forecast_Remaining);
      const eac = actual + forecastRemaining;
      return {
        projectId, reportingDate: dateValue(row.Reporting_Date), wbsId: text(row.WBS_ID), controlAccount: text(row.Control_Account),
        epcPhase: text(row.EPC_Phase), discipline: text(row.Discipline), costCategory: text(row.Cost_Category),
        budgetBac: numberValue(row.Budget_BAC), plannedValuePv: numberValue(row.Planned_Value_PV), earnedValueEv: numberValue(row.Earned_Value_EV),
        actualCostAc: actual, committedCost: numberValue(row.Committed_Cost), forecastRemaining, etc: forecastRemaining,
        eac, varianceAtCompletion: numberValue(row.Budget_BAC) - eac, currency: 'USD',
      };
    });
    const deliverableWorkflow: DeliverableWorkflow[] = deliverableInput.map((row) => ({
      projectId, itemId: text(row.Item_ID), wbsId: text(row.WBS_ID), epcPhase: text(row.EPC_Phase), discipline: text(row.Discipline),
      areaSystem: text(row.Area_System), itemType: text(row.Item_Type), description: text(row.Description), responsible: text(row.Responsible),
      plannedStart: dateValue(row.Planned_Start), plannedFinish: dateValue(row.Planned_Finish), currentForecastFinish: dateValue(row.Current_Forecast_Finish),
      actualFinish: dateValue(row.Actual_Finish) || null, weight: percentValue(row.Weight_Pct) / 100, currentStatus: flowStatus(row.Current_Status), reportingDate: dateValue(row.Reporting_Date) || reportingDate,
    }));
    const statusHistory: FlowSnapshot[] = statusInput.map((row) => ({
      projectId, itemId: text(row.Item_ID), wbsId: text(row.WBS_ID), phase: text(row.EPC_Phase), discipline: text(row.Discipline), itemType: text(row.Item_Type),
      responsible: text(row.Responsible), reportingDate: dateValue(row.Reporting_Date), status: flowStatus(row.Status),
    }));
    const resource: ResourceUtilization[] = resourceInput.map((row) => ({
      projectId, reportingPeriod: dateValue(row.Reporting_Period), resource: text(row.Resource_Name), wbsId: text(row.WBS_ID), phase: text(row.EPC_Phase),
      discipline: text(row.Discipline), capacityMh: numberValue(row.Available_MH), plannedMh: numberValue(row.Planned_MH), actualMh: numberValue(row.Actual_MH),
      forecastMh: numberValue(row.Forecast_MH), location: text(row.Location),
    }));
    const riskRegister: ProjectRisk[] = riskInput.map((row) => {
      const impact = Math.max(numberValue(row.Cost_Impact_1_5), numberValue(row.Schedule_Impact_1_5), numberValue(row.HSE_Impact_1_5));
      const probability = numberValue(row.Probability_1_5);
      return {
        projectId, riskId: text(row.Risk_ID), wbsId: text(row.WBS_ID), phase: text(row.EPC_Phase), discipline: text(row.Discipline),
        title: text(row.Risk_Description), probability, impact, score: probability * impact, owner: text(row.Risk_Owner), mitigation: text(row.Mitigation_Action),
        status: text(row.Status), potentialCostExposure: numberValue(row.Potential_Cost_Exposure), potentialDelayDays: numberValue(row.Potential_Delay_Days),
      };
    });
    const milestoneHistory: MilestoneTrend[] = milestoneInput.map((row) => {
      const baselineDate = dateValue(row.Baseline_Date);
      const forecastDate = dateValue(row.Current_Forecast_Date);
      const actualDate = dateValue(row.Actual_Date) || null;
      return {
        projectId, reportingDate: dateValue(row.Reporting_Date), milestoneId: text(row.Milestone_ID), milestone: text(row.Milestone_Name), wbsId: text(row.WBS_ID),
        phase: text(row.EPC_Phase), discipline: text(row.Discipline), baselineDate, previousForecastDate: dateValue(row.Previous_Forecast_Date), forecastDate,
        actualDate, responsible: text(row.Responsible), critical: boolValue(row.Critical_YN), status: actualDate ? 'Completed' : daysBetween(baselineDate, forecastDate) > 0 ? 'Delayed' : 'On Track',
      };
    });
    const database: ProjectControlsDatabase = { wbsSchedule, costEvm, deliverableWorkflow, statusHistory, resource, riskRegister, milestoneHistory };
    (Object.entries(database) as Array<[keyof ProjectControlsDatabase, unknown[]]>).forEach(([name, rows]) => {
      if (!rows.length) warnings.push(`${projectId}: no rows in ${name}.`);
    });

    const financeStatus = text(financeRow.Commercial_Status) === 'Bidding' ? 'Bidding' : 'Executing';
    const invoiced = numberValue(financeRow.Invoiced);
    const cashCollected = numberValue(financeRow.Cash_Collected);
    const metadata: ImportedProjectMetadata = {
      id: projectId,
      name: text(metadataRow.Project_Name) || projectId,
      shortName: text(metadataRow.Project_Short_Name) || text(metadataRow.Project_Name) || projectId,
      client: text(metadataRow.Client) || 'Not specified',
      scope: text(metadataRow.Contract_Scope) || 'EPC portfolio',
      reportingDate,
      currency: 'USD',
      finance: {
        commercialStatus: financeStatus,
        contractValue: numberValue(financeRow.Contract_Value), tenderValue: numberValue(financeRow.Tender_Value), approvedChanges: numberValue(financeRow.Approved_Changes),
        invoiced, cashCollected, accountsReceivable: invoiced - cashCollected, retention: numberValue(financeRow.Retention),
        unbilledRevenue: numberValue(financeRow.Unbilled_Revenue), accountsPayable: numberValue(financeRow.Accounts_Payable), accruals: numberValue(financeRow.Accruals),
      },
    };
    return buildReportProjectFromDatabase(metadata, database);
  });

  return { scopes: buildReportScopesFromProjects(projects), projects, rowCounts, warnings, ignoredSheets };
};

export const requiredProjectControlSheets = Object.keys(REQUIRED_SHEETS) as ProjectControlSheetName[];
