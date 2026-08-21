import fs from "node:fs/promises";
import path from "node:path";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const projectRoot = path.resolve(process.cwd());
const outputDir = path.join(projectRoot, "public", "templates");
const qaDir = path.join(projectRoot, "qa", "excel-template");
const outputPath = path.join(outputDir, "PTSC_MC_Project_Controls_Input_Template.xlsx");
await fs.mkdir(outputDir, { recursive: true });
await fs.mkdir(qaDir, { recursive: true });

const workbook = Workbook.create();
workbook.comments.setSelf({ displayName: "PTSC M&C Project Controls" });

const COLORS = {
  navy: "#123B4A",
  teal: "#007F83",
  tealLight: "#DDEEEF",
  blueInput: "#0070C0",
  greenFormula: "#226B3A",
  greenFill: "#E2F0D9",
  white: "#FFFFFF",
  ink: "#17313D",
  muted: "#5D747E",
  line: "#CCD9DE",
  amber: "#FFF2CC",
  red: "#FCE4D6",
};

const DAY = 86_400_000;
const iso = (date) => date.toISOString().slice(0, 10);
const dateValue = (value) => value ? new Date(`${value}T00:00:00Z`) : null;
const shiftDate = (value, days) => iso(new Date(new Date(`${value}T00:00:00Z`).getTime() + days * DAY));
const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const colName = (zeroBased) => {
  let value = zeroBased + 1;
  let result = "";
  while (value > 0) {
    const remainder = (value - 1) % 26;
    result = String.fromCharCode(65 + remainder) + result;
    value = Math.floor((value - 1) / 26);
  }
  return result;
};

const projects = [
  { id: "LDV", shortName: "LDV CPP", name: "Lac Da Vang CPP", client: "NOC Energy", scope: "EPCIC", commercialStatus: "Executing", factor: 1, progress: 0.58, slippage: 18, costFactor: 1.04, contractValue: 428_000_000, tenderValue: 0, approvedChanges: 12_000_000, invoiced: 210_000_000, cashCollected: 195_000_000, retention: 10_000_000, unbilledRevenue: 32_000_000, accountsPayable: 28_000_000, accruals: 12_000_000 },
  { id: "BB1", shortName: "Block B #1", name: "Block B - EPCI #1", client: "Southern Gas JV", scope: "EPCI", commercialStatus: "Executing", factor: 0.78, progress: 0.42, slippage: 9, costFactor: 0.97, contractValue: 296_000_000, tenderValue: 0, approvedChanges: 5_000_000, invoiced: 108_000_000, cashCollected: 96_000_000, retention: 6_000_000, unbilledRevenue: 24_000_000, accountsPayable: 19_000_000, accruals: 8_000_000 },
  { id: "BB2", shortName: "Block B #2", name: "Block B - EPCI #2", client: "Southern Gas JV", scope: "EPCI", commercialStatus: "Bidding", factor: 0.64, progress: 0.24, slippage: 31, costFactor: 1.11, contractValue: 0, tenderValue: 238_000_000, approvedChanges: 0, invoiced: 0, cashCollected: 0, retention: 0, unbilledRevenue: 0, accountsPayable: 2_000_000, accruals: 1_000_000 },
  { id: "STT", shortName: "STT 2B", name: "Su Tu Trang Phase 2B", client: "Offshore Delta Co.", scope: "EPCIC-BF", commercialStatus: "Bidding", factor: 0.52, progress: 0.67, slippage: -4, costFactor: 0.93, contractValue: 0, tenderValue: 182_000_000, approvedChanges: 0, invoiced: 0, cashCollected: 0, retention: 0, unbilledRevenue: 0, accountsPayable: 1_000_000, accruals: 500_000 },
];

const reportingDates = ["2026-01-31", "2026-02-28", "2026-03-31", "2026-04-30", "2026-05-31", "2026-06-30", "2026-07-31", "2026-08-10"];
const flowStatuses = ["Backlog", "Engineering Review", "Vendor", "Construction", "QA/QC", "Completed"];
const disciplines = ["Process", "Structural", "Piping", "Mechanical", "Electrical", "Instrument", "QA/QC", "Commissioning", "Marine", "Project Controls"];

const activityDefinitions = [
  ["1.1", "ENG-100", "Design basis and FEED validation", "Engineering", "Process", "Topside", "2026-01-05", "2026-02-13", ""],
  ["1.2", "ENG-210", "Detailed engineering - 60% model", "Engineering", "Structural", "Topside", "2026-02-02", "2026-04-30", "ENG-100"],
  ["1.3", "ENG-320", "IFC drawing release", "Engineering", "Piping", "Utilities", "2026-04-01", "2026-07-15", "ENG-210"],
  ["2.1", "PRO-110", "Long lead equipment purchase orders", "Procurement", "Mechanical", "Vendor Packages", "2026-02-16", "2026-05-29", "ENG-100"],
  ["2.2", "PRO-230", "Vendor document and expediting", "Procurement", "Mechanical", "Gas System", "2026-05-04", "2026-10-30", "PRO-110"],
  ["3.1", "FAB-100", "First steel and primary structure", "Fabrication", "Structural", "Fabrication Yard", "2026-04-20", "2026-08-28", "ENG-210"],
  ["3.2", "FAB-240", "Module fabrication and assembly", "Fabrication", "Piping", "Topside Modules", "2026-07-06", "2027-01-29", "FAB-100"],
  ["3.3", "FAB-360", "Mechanical completion", "Fabrication", "Commissioning", "Systems Completion", "2026-12-01", "2027-03-12", "FAB-240"],
  ["4.1", "LDO-100", "Loadout readiness and weighing", "Loadout", "Marine", "Loadout Quay", "2027-02-01", "2027-03-19", "FAB-360"],
  ["5.1", "TIH-100", "Transportation and installation", "T&I / HUC", "Marine", "Offshore Field", "2027-03-22", "2027-05-14", "LDO-100"],
  ["5.2", "TIH-220", "Hook-up and commissioning", "T&I / HUC", "Commissioning", "Commissioning Systems", "2027-05-17", "2027-08-20", "TIH-100"],
];

const wbsRows = projects.flatMap((project) => activityDefinitions.map((activity, index) => {
  const [wbs, activityId, activityName, phase, discipline, area, baselineStart, baselineFinish, predecessor] = activity;
  const progress = clamp(project.progress + 0.48 - index * 0.11);
  const startSlip = Math.round(project.slippage * Math.max(0, index - 1) / 10);
  const finishSlip = Math.round(project.slippage * (index + 2) / 8);
  return {
    Project_ID: project.id,
    Project_Short_Name: project.shortName,
    Project_Name: project.name,
    Client: project.client,
    Contract_Scope: project.scope,
    Commercial_Status: project.commercialStatus,
    WBS_ID: wbs,
    Parent_WBS_ID: wbs.split(".")[0],
    EPC_Phase: phase,
    Area_System: area,
    Discipline: discipline,
    Activity_ID: activityId,
    Activity_Name: activityName,
    Activity_Type: index >= 7 ? "Milestone / Gate" : "Activity",
    Responsible: `${phase} Manager`,
    Contractor_Subcontractor: index < 5 ? "PTSC M&C" : "Fabrication Subcontractor",
    Baseline_Start: dateValue(baselineStart),
    Baseline_Finish: dateValue(baselineFinish),
    Current_Start: dateValue(shiftDate(baselineStart, startSlip)),
    Current_Finish: dateValue(shiftDate(baselineFinish, finishSlip)),
    Actual_Start: progress > 0 ? dateValue(shiftDate(baselineStart, index % 3 === 0 ? 2 : 0)) : null,
    Actual_Finish: progress === 1 ? dateValue(shiftDate(baselineFinish, Math.min(finishSlip, 4))) : null,
    Predecessor_ID: predecessor,
    Relationship: predecessor ? "FS" : "",
    Total_Float_Days: Math.max(-25, 14 - finishSlip),
    Critical_YN: index >= 5 || finishSlip > 10 ? "Y" : "N",
    Milestone_YN: index >= 7 ? "Y" : "N",
    Weight_Pct: 1 / activityDefinitions.length,
    Physical_Progress_Pct: progress,
    Reporting_Date: dateValue("2026-08-10"),
    Status: progress === 1 ? "Completed" : progress > 0 ? "In Progress" : "Not Started",
  };
}));

const controlAccounts = [
  ["1.0", "Project Management", "Project Management", "Project Controls", 38],
  ["2.2", "Engineering - Structural", "Engineering", "Structural", 45],
  ["3.1", "Procurement - Equipment", "Procurement", "Mechanical", 121],
  ["4.1", "Fabrication - Structure", "Fabrication", "Structural", 151],
  ["7.0", "Loadout and T&I", "T&I / HUC", "Marine", 48],
];

const costRows = projects.flatMap((project) => reportingDates.flatMap((reportingDate, periodIndex) => controlAccounts.map((account, accountIndex) => {
  const [wbsId, controlAccount, phase, discipline, baseMillion] = account;
  const bac = Math.round(baseMillion * 1_000_000 * project.factor);
  const pvRatio = clamp(0.05 + periodIndex * 0.105 - accountIndex * 0.009, 0.01, 0.92);
  const scheduleFactor = clamp(1 - project.slippage / 180, 0.82, 1.08);
  const evRatio = periodIndex === reportingDates.length - 1 ? clamp(project.progress - accountIndex * 0.012, 0.02, 1) : clamp(pvRatio * scheduleFactor, 0.01, project.progress);
  const pv = Math.round(bac * pvRatio);
  const ev = Math.round(bac * evRatio);
  const ac = Math.round(ev * project.costFactor);
  const eac = Math.round(bac * project.costFactor);
  return {
    Project_ID: project.id,
    Reporting_Date: dateValue(reportingDate),
    WBS_ID: wbsId,
    Control_Account: controlAccount,
    EPC_Phase: phase,
    Discipline: discipline,
    Cost_Category: `${discipline} control account`,
    Budget_BAC: bac,
    Planned_Value_PV: pv,
    Earned_Value_EV: ev,
    Actual_Cost_AC: ac,
    Committed_Cost: Math.round(bac * (0.28 + periodIndex * 0.075)),
    Forecast_Remaining: Math.max(0, eac - ac),
    Currency: "USD",
    Exchange_Rate_to_USD: 1,
    Contract_Value: project.contractValue,
    Tender_Value: project.tenderValue,
    Approved_Changes: project.approvedChanges,
    Invoiced: project.invoiced,
    Cash_Collected: project.cashCollected,
    Retention: project.retention,
    Unbilled_Revenue: project.unbilledRevenue,
    Accounts_Payable: project.accountsPayable,
    Accruals: project.accruals,
    Commercial_Status: project.commercialStatus,
  };
})));

const deliverableRows = projects.flatMap((project) => Array.from({ length: 12 }, (_, index) => {
  const phase = ["Engineering", "Procurement", "Fabrication", "T&I / HUC"][index % 4];
  const discipline = disciplines[(index * 2 + 1) % 8];
  const statusIndex = clamp(Math.floor((project.progress * 6 + 1.1 - index * 0.22)), 0, 5);
  const status = flowStatuses[statusIndex];
  const plannedFinish = shiftDate("2026-08-10", -55 + index * 12);
  const forecastFinish = shiftDate(plannedFinish, Math.round(project.slippage * (0.35 + index / 30)));
  return {
    Project_ID: project.id,
    Item_ID: `WI-${String(index + 1).padStart(3, "0")}`,
    WBS_ID: `${2 + index % 7}.${1 + index % 5}`,
    EPC_Phase: phase,
    Discipline: discipline,
    Area_System: index % 2 ? "Topside" : "Utilities",
    Item_Type: index % 3 === 0 ? "Drawing" : index % 3 === 1 ? "Vendor Document" : "Workpack",
    Description: `${discipline} controlled deliverable ${index + 1}`,
    Responsible: `${discipline} Lead`,
    Planned_Start: dateValue(shiftDate(plannedFinish, -65)),
    Planned_Finish: dateValue(plannedFinish),
    Current_Forecast_Finish: dateValue(forecastFinish),
    Actual_Finish: status === "Completed" ? dateValue(shiftDate(forecastFinish, -2)) : null,
    Weight_Pct: 1 / 12,
    Current_Status: status,
    Reporting_Date: dateValue("2026-08-10"),
  };
}));

const statusRows = projects.flatMap((project) => reportingDates.flatMap((reportingDate, periodIndex) => Array.from({ length: 12 }, (_, itemIndex) => {
  const maturity = periodIndex * 0.68 + project.progress * 2.2 - itemIndex * 0.17;
  const statusIndex = clamp(Math.floor(maturity), 0, 5);
  const phase = ["Engineering", "Procurement", "Fabrication", "T&I / HUC"][itemIndex % 4];
  const discipline = disciplines[(itemIndex * 2 + 1) % 8];
  return {
    Project_ID: project.id,
    Item_ID: `WI-${String(itemIndex + 1).padStart(3, "0")}`,
    WBS_ID: `${2 + itemIndex % 7}.${1 + itemIndex % 5}`,
    EPC_Phase: phase,
    Discipline: discipline,
    Item_Type: itemIndex % 3 === 0 ? "Drawing" : itemIndex % 3 === 1 ? "Vendor Document" : "Workpack",
    Responsible: `${discipline} Lead`,
    Reporting_Date: dateValue(reportingDate),
    Status: flowStatuses[statusIndex],
  };
})));

const resourceDefinitions = [
  ["RES-001", "Process Engineering", "Engineering", "Process", "Engineering Lead", "Vung Tau Office", 18400, 0.98, 1.04, 38],
  ["RES-002", "Structural Engineering", "Engineering", "Structural", "Engineering Lead", "Vung Tau Office", 22600, 1.08, 1.12, 42],
  ["RES-003", "Piping Engineering", "Engineering", "Piping", "Engineering Lead", "Vung Tau Office", 17600, 1.03, 1.08, 40],
  ["RES-004", "Procurement and Expediting", "Procurement", "Mechanical", "Procurement Lead", "Vung Tau Office", 15200, 0.91, 0.87, 36],
  ["RES-005", "Construction Management", "Fabrication", "Project Controls", "Site Manager", "Fabrication Yard", 19800, 1.15, 1.21, 45],
  ["RES-006", "Yard Production", "Fabrication", "Structural", "Yard Manager", "Fabrication Yard", 58000, 0.92, 0.96, 24],
  ["RES-007", "QA/QC and Completion", "Fabrication", "Commissioning", "Completion Lead", "Fabrication Yard", 16800, 1.04, 1.09, 39],
  ["RES-008", "Marine and HUC", "T&I / HUC", "Marine", "Marine Manager", "Offshore Field", 12500, 0.48, 0.32, 55],
];

const resourceRows = projects.flatMap((project) => resourceDefinitions.map((resource, index) => {
  const [resourceId, name, phase, discipline, role, location, baseAvailable, planFactor, actualFactor, rate] = resource;
  const available = Math.round(baseAvailable * project.factor);
  const maturity = 0.75 + project.progress / 4;
  const planned = Math.round(available * planFactor * maturity);
  const actual = Math.round(available * actualFactor * maturity);
  return {
    Project_ID: project.id,
    Reporting_Period: dateValue("2026-08-10"),
    Resource_ID: resourceId,
    Resource_Name: name,
    Company: "PTSC M&C",
    Department: phase,
    Discipline: discipline,
    Role: role,
    Location: location,
    WBS_ID: `${index + 2}.0`,
    EPC_Phase: phase,
    Available_MH: available,
    Planned_MH: planned,
    Actual_MH: actual,
    Forecast_MH: Math.round(Math.max(planned, actual) * 1.06),
    Overtime_MH: Math.max(0, actual - available),
    Rate_USD_per_MH: rate,
  };
}));

const riskTitles = [
  "Vendor document approval delay",
  "Structural steel delivery exposure",
  "Yard productivity below plan",
  "Heavy lift vessel window availability",
  "Late design change from Client",
  "Commissioning dossier backlog",
];
const riskOwners = ["Engineering Manager", "Procurement Manager", "Construction Manager", "Marine Manager", "Project Manager", "Completion Manager"];
const mitigationActions = [
  "Run weekly joint review and 48-hour comment closure lane.",
  "Secure alternate mill slot and monitor shipping weekly.",
  "Deploy second shift and daily constraint removal meeting.",
  "Hold backup vessel slot and freeze offshore sequence.",
  "Operate formal change gate with cost and schedule impact note.",
  "Create system-based dossier sprint and daily burn target.",
];

const riskRows = projects.flatMap((project) => riskTitles.map((title, index) => {
  const probability = clamp(2 + ((index * 2 + Math.round(project.slippage / 10)) % 4), 1, 5);
  const impact = clamp(2 + ((index + Math.round(project.slippage / 15)) % 4), 1, 5);
  const phase = ["Engineering", "Procurement", "Fabrication", "T&I / HUC", "Engineering", "T&I / HUC"][index];
  const discipline = ["Piping", "Mechanical", "Structural", "Marine", "Process", "Commissioning"][index];
  return {
    Project_ID: project.id,
    Risk_ID: `RSK-${String(index + 1).padStart(3, "0")}`,
    Date_Identified: dateValue(shiftDate("2026-08-10", -110 + index * 11)),
    WBS_ID: `${index + 2}.0`,
    EPC_Phase: phase,
    Discipline: discipline,
    Risk_Category: index % 2 ? "Schedule" : "Cost / Delivery",
    Risk_Description: title,
    Cause: "Current project constraint requiring active ownership.",
    Consequence: "Potential cost growth and critical-path movement.",
    Probability_1_5: probability,
    Cost_Impact_1_5: impact,
    Schedule_Impact_1_5: Math.max(1, impact - (index % 2)),
    HSE_Impact_1_5: Math.max(1, impact - 2),
    Risk_Owner: riskOwners[index],
    Mitigation_Action: mitigationActions[index],
    Action_Owner: riskOwners[index],
    Due_Date: dateValue(shiftDate("2026-08-10", 12 + index * 6)),
    Status: index === 5 && project.progress > 0.6 ? "Monitoring" : "Open",
    Residual_Probability_1_5: Math.max(1, probability - 1),
    Residual_Impact_1_5: Math.max(1, impact - 1),
    Potential_Cost_Exposure: Math.round((0.35 + index * 0.14) * 1_000_000 * project.factor),
    Potential_Delay_Days: Math.max(4, Math.round(project.slippage + index * 3)),
  };
}));

const milestoneDefinitions = [
  ["MS-001", "60% Model Review", "Engineering", "Process", "2026-04-30"],
  ["MS-002", "IFC Release Complete", "Engineering", "Piping", "2026-07-15"],
  ["MS-003", "First Steel", "Fabrication", "Structural", "2026-05-04"],
  ["MS-004", "Mechanical Completion", "Fabrication", "Commissioning", "2027-03-12"],
  ["MS-005", "Ready for Start-up", "T&I / HUC", "Commissioning", "2027-08-20"],
];
const milestoneReportingDates = ["2026-04-02", "2026-05-01", "2026-06-01", "2026-07-01", "2026-08-01", "2026-08-10"];
const milestoneRows = projects.flatMap((project) => milestoneDefinitions.flatMap((milestone, milestoneIndex) => milestoneReportingDates.map((reportingDate, reportIndex) => {
  const [milestoneId, milestoneName, phase, discipline, baselineDate] = milestone;
  const previousForecast = shiftDate(baselineDate, Math.round(project.slippage * (Math.max(0, reportIndex - 1) / 5) * (0.65 + milestoneIndex * 0.09)));
  const currentForecast = shiftDate(baselineDate, Math.round(project.slippage * (reportIndex / 5) * (0.65 + milestoneIndex * 0.09)));
  return {
    Project_ID: project.id,
    Reporting_Date: dateValue(reportingDate),
    Milestone_ID: milestoneId,
    Milestone_Name: milestoneName,
    WBS_ID: `${milestoneIndex + 2}.0`,
    EPC_Phase: phase,
    Discipline: discipline,
    Baseline_Date: dateValue(baselineDate),
    Previous_Forecast_Date: dateValue(previousForecast),
    Current_Forecast_Date: dateValue(currentForecast),
    Actual_Date: null,
    Responsible: `${phase} Manager`,
    Critical_YN: milestoneIndex >= 2 ? "Y" : "N",
  };
})));

const sheetSpecs = [
  {
    name: "WBS_SCHEDULE",
    title: "01 | WBS Schedule and Gantt Input",
    purpose: "Baseline, current forecast, actual dates and progress for the integrated EPC schedule.",
    grain: "One row = one project activity or milestone at the current reporting cut-off.",
    rows: wbsRows,
    headers: ["Project_ID", "Project_Short_Name", "Project_Name", "Client", "Contract_Scope", "Commercial_Status", "WBS_ID", "Parent_WBS_ID", "EPC_Phase", "Area_System", "Discipline", "Activity_ID", "Activity_Name", "Activity_Type", "Responsible", "Contractor_Subcontractor", "Baseline_Start", "Baseline_Finish", "Current_Start", "Current_Finish", "Actual_Start", "Actual_Finish", "Duration_Days", "Predecessor_ID", "Relationship", "Total_Float_Days", "Critical_YN", "Milestone_YN", "Weight_Pct", "Physical_Progress_Pct", "Reporting_Date", "Status", "Data_Quality"],
    formulas: {
      Duration_Days: ({ ref }) => `=IF(OR(${ref("Current_Start")}="",${ref("Current_Finish")}=""),"",${ref("Current_Finish")}-${ref("Current_Start")}+1)`,
      Data_Quality: ({ ref }) => `=IF(OR(${ref("Project_ID")}="",${ref("WBS_ID")}="",${ref("Activity_ID")}="",${ref("Baseline_Start")}="",${ref("Baseline_Finish")}="",${ref("Reporting_Date")}=""),"CHECK","OK")`,
    },
    validations: {
      Commercial_Status: ["Executing", "Bidding", "On Hold", "Closed"],
      EPC_Phase: ["Project Management", "Engineering", "Procurement", "Fabrication", "Loadout", "T&I / HUC"],
      Discipline: disciplines,
      Relationship: ["FS", "SS", "FF", "SF"],
      Critical_YN: ["Y", "N"],
      Milestone_YN: ["Y", "N"],
      Status: ["Not Started", "In Progress", "Completed", "On Hold"],
    },
  },
  {
    name: "COST_EVM",
    title: "02 | Cost, EVM and Finance Reconciliation Input",
    purpose: "Monthly BAC, PV, EV, AC and commitments aligned with project commercial and accounting balances.",
    grain: "One row = one project control account for one reporting date. Amounts are in the stated currency.",
    rows: costRows,
    headers: ["Project_ID", "Reporting_Date", "WBS_ID", "Control_Account", "EPC_Phase", "Discipline", "Cost_Category", "Budget_BAC", "Planned_Value_PV", "Earned_Value_EV", "Actual_Cost_AC", "Committed_Cost", "Forecast_Remaining", "ETC", "EAC", "Variance_at_Completion", "CPI", "SPI", "Cost_Variance_CV", "Schedule_Variance_SV", "Currency", "Exchange_Rate_to_USD", "Contract_Value", "Tender_Value", "Approved_Changes", "Invoiced", "Cash_Collected", "Accounts_Receivable", "Retention", "Unbilled_Revenue", "Accounts_Payable", "Accruals", "Commercial_Status", "Data_Quality"],
    formulas: {
      ETC: ({ ref }) => `=${ref("Forecast_Remaining")}`,
      EAC: ({ ref }) => `=${ref("Actual_Cost_AC")}+${ref("ETC")}`,
      Variance_at_Completion: ({ ref }) => `=${ref("Budget_BAC")}-${ref("EAC")}`,
      CPI: ({ ref }) => `=IFERROR(${ref("Earned_Value_EV")}/${ref("Actual_Cost_AC")},0)`,
      SPI: ({ ref }) => `=IFERROR(${ref("Earned_Value_EV")}/${ref("Planned_Value_PV")},0)`,
      Cost_Variance_CV: ({ ref }) => `=${ref("Earned_Value_EV")}-${ref("Actual_Cost_AC")}`,
      Schedule_Variance_SV: ({ ref }) => `=${ref("Earned_Value_EV")}-${ref("Planned_Value_PV")}`,
      Accounts_Receivable: ({ ref }) => `=${ref("Invoiced")}-${ref("Cash_Collected")}`,
      Data_Quality: ({ ref }) => `=IF(OR(${ref("Project_ID")}="",${ref("Reporting_Date")}="",${ref("WBS_ID")}="",${ref("Budget_BAC")}<=0,${ref("Planned_Value_PV")}<0,${ref("Earned_Value_EV")}<0,${ref("Actual_Cost_AC")}<0),"CHECK","OK")`,
    },
    validations: {
      EPC_Phase: ["Project Management", "Engineering", "Procurement", "Fabrication", "Loadout", "T&I / HUC"],
      Discipline: disciplines,
      Currency: ["USD", "VND", "EUR", "GBP", "SGD"],
      Commercial_Status: ["Executing", "Bidding", "On Hold", "Closed"],
    },
  },
  {
    name: "DELIVERABLE_WORKFLOW",
    title: "03 | Deliverable Workflow Input",
    purpose: "Current engineering, procurement, construction and completion deliverables for burndown and progress views.",
    grain: "One row = one controlled deliverable at the current reporting cut-off.",
    rows: deliverableRows,
    headers: ["Project_ID", "Item_ID", "WBS_ID", "EPC_Phase", "Discipline", "Area_System", "Item_Type", "Description", "Responsible", "Planned_Start", "Planned_Finish", "Current_Forecast_Finish", "Actual_Finish", "Weight_Pct", "Current_Status", "Reporting_Date", "Is_Overdue", "Remaining_Weight", "Data_Quality"],
    formulas: {
      Is_Overdue: ({ ref }) => `=IF(AND(${ref("Current_Status")}<>"Completed",${ref("Current_Forecast_Finish")}<${ref("Reporting_Date")}),"Y","N")`,
      Remaining_Weight: ({ ref }) => `=IF(${ref("Current_Status")}="Completed",0,${ref("Weight_Pct")})`,
      Data_Quality: ({ ref }) => `=IF(OR(${ref("Project_ID")}="",${ref("Item_ID")}="",${ref("WBS_ID")}="",${ref("Current_Status")}="",${ref("Reporting_Date")}=""),"CHECK","OK")`,
    },
    validations: {
      EPC_Phase: ["Engineering", "Procurement", "Fabrication", "Loadout", "T&I / HUC"],
      Discipline: disciplines,
      Current_Status: flowStatuses,
    },
  },
  {
    name: "STATUS_HISTORY",
    title: "04 | Status History Input",
    purpose: "Historical status snapshots for cumulative flow, backlog aging and burndown trends.",
    grain: "One row = one controlled item status at one reporting date; keep item identity stable across periods.",
    rows: statusRows,
    headers: ["Project_ID", "Item_ID", "WBS_ID", "EPC_Phase", "Discipline", "Item_Type", "Responsible", "Reporting_Date", "Status", "Status_Sequence", "Is_Complete", "Data_Quality"],
    formulas: {
      Status_Sequence: ({ ref }) => `=IFERROR(MATCH(${ref("Status")},{"Backlog","Engineering Review","Vendor","Construction","QA/QC","Completed"},0),0)`,
      Is_Complete: ({ ref }) => `=IF(${ref("Status")}="Completed",1,0)`,
      Data_Quality: ({ ref }) => `=IF(OR(${ref("Project_ID")}="",${ref("Item_ID")}="",${ref("Reporting_Date")}="",${ref("Status")}=""),"CHECK","OK")`,
    },
    validations: {
      EPC_Phase: ["Engineering", "Procurement", "Fabrication", "Loadout", "T&I / HUC"],
      Discipline: disciplines,
      Status: flowStatuses,
    },
  },
  {
    name: "RESOURCE",
    title: "05 | Resource Capacity and Utilization Input",
    purpose: "Capacity, planned, actual and forecast man-hours by project, team, EPC phase and discipline.",
    grain: "One row = one resource pool for one project and reporting period.",
    rows: resourceRows,
    headers: ["Project_ID", "Reporting_Period", "Resource_ID", "Resource_Name", "Company", "Department", "Discipline", "Role", "Location", "WBS_ID", "EPC_Phase", "Available_MH", "Planned_MH", "Actual_MH", "Forecast_MH", "Overtime_MH", "Rate_USD_per_MH", "Planned_Utilization_Pct", "Actual_Utilization_Pct", "Variance_MH", "Forecast_Cost", "Data_Quality"],
    formulas: {
      Planned_Utilization_Pct: ({ ref }) => `=IFERROR(${ref("Planned_MH")}/${ref("Available_MH")},0)`,
      Actual_Utilization_Pct: ({ ref }) => `=IFERROR(${ref("Actual_MH")}/${ref("Available_MH")},0)`,
      Variance_MH: ({ ref }) => `=${ref("Actual_MH")}-${ref("Planned_MH")}`,
      Forecast_Cost: ({ ref }) => `=${ref("Forecast_MH")}*${ref("Rate_USD_per_MH")}`,
      Data_Quality: ({ ref }) => `=IF(OR(${ref("Project_ID")}="",${ref("Reporting_Period")}="",${ref("Resource_ID")}="",${ref("Available_MH")}<=0),"CHECK","OK")`,
    },
    validations: {
      EPC_Phase: ["Project Management", "Engineering", "Procurement", "Fabrication", "Loadout", "T&I / HUC"],
      Discipline: disciplines,
    },
  },
  {
    name: "RISK_REGISTER",
    title: "06 | Project Risk Register Input",
    purpose: "Risk probability, multidimensional impact, exposure, owner, mitigation and residual risk.",
    grain: "One row = one current project risk. Probability and impacts use a controlled 1-5 scale.",
    rows: riskRows,
    headers: ["Project_ID", "Risk_ID", "Date_Identified", "WBS_ID", "EPC_Phase", "Discipline", "Risk_Category", "Risk_Description", "Cause", "Consequence", "Probability_1_5", "Cost_Impact_1_5", "Schedule_Impact_1_5", "HSE_Impact_1_5", "Overall_Impact", "Risk_Score", "Risk_Level", "Risk_Owner", "Mitigation_Action", "Action_Owner", "Due_Date", "Status", "Residual_Probability_1_5", "Residual_Impact_1_5", "Residual_Score", "Potential_Cost_Exposure", "Potential_Delay_Days", "Data_Quality"],
    formulas: {
      Overall_Impact: ({ ref }) => `=MAX(${ref("Cost_Impact_1_5")},${ref("Schedule_Impact_1_5")},${ref("HSE_Impact_1_5")})`,
      Risk_Score: ({ ref }) => `=${ref("Probability_1_5")}*${ref("Overall_Impact")}`,
      Risk_Level: ({ ref }) => `=IF(${ref("Risk_Score")}>=15,"Critical",IF(${ref("Risk_Score")}>=10,"High",IF(${ref("Risk_Score")}>=5,"Medium","Low")))`,
      Residual_Score: ({ ref }) => `=${ref("Residual_Probability_1_5")}*${ref("Residual_Impact_1_5")}`,
      Data_Quality: ({ ref }) => `=IF(OR(${ref("Project_ID")}="",${ref("Risk_ID")}="",${ref("Probability_1_5")}<1,${ref("Probability_1_5")}>5,${ref("Overall_Impact")}<1,${ref("Overall_Impact")}>5),"CHECK","OK")`,
    },
    validations: {
      EPC_Phase: ["Project Management", "Engineering", "Procurement", "Fabrication", "Loadout", "T&I / HUC"],
      Discipline: disciplines,
      Status: ["Open", "Monitoring", "Closed", "Accepted"],
    },
    wholeNumberColumns: ["Probability_1_5", "Cost_Impact_1_5", "Schedule_Impact_1_5", "HSE_Impact_1_5", "Residual_Probability_1_5", "Residual_Impact_1_5"],
  },
  {
    name: "MILESTONE_HISTORY",
    title: "07 | Milestone Forecast History Input",
    purpose: "Historic baseline and forecast dates used to identify progressive milestone slippage.",
    grain: "One row = one milestone forecast at one reporting date; never overwrite prior reporting rows.",
    rows: milestoneRows,
    headers: ["Project_ID", "Reporting_Date", "Milestone_ID", "Milestone_Name", "WBS_ID", "EPC_Phase", "Discipline", "Baseline_Date", "Previous_Forecast_Date", "Current_Forecast_Date", "Actual_Date", "Responsible", "Critical_YN", "Status", "Movement_Days", "Variance_to_Baseline_Days", "Data_Quality"],
    formulas: {
      Status: ({ ref }) => `=IF(${ref("Actual_Date")}<>"","Completed",IF(${ref("Current_Forecast_Date")}>${ref("Baseline_Date")},"Delayed","On Track"))`,
      Movement_Days: ({ ref }) => `=${ref("Current_Forecast_Date")}-${ref("Previous_Forecast_Date")}`,
      Variance_to_Baseline_Days: ({ ref }) => `=${ref("Current_Forecast_Date")}-${ref("Baseline_Date")}`,
      Data_Quality: ({ ref }) => `=IF(OR(${ref("Project_ID")}="",${ref("Reporting_Date")}="",${ref("Milestone_ID")}="",${ref("Baseline_Date")}="",${ref("Current_Forecast_Date")}=""),"CHECK","OK")`,
    },
    validations: {
      EPC_Phase: ["Engineering", "Procurement", "Fabrication", "Loadout", "T&I / HUC"],
      Discipline: disciplines,
      Critical_YN: ["Y", "N"],
    },
  },
];

const dateHeaders = new Set(["Reporting_Date", "Reporting_Period", "Baseline_Start", "Baseline_Finish", "Current_Start", "Current_Finish", "Actual_Start", "Actual_Finish", "Planned_Start", "Planned_Finish", "Current_Forecast_Finish", "Date_Identified", "Due_Date", "Baseline_Date", "Previous_Forecast_Date", "Current_Forecast_Date", "Actual_Date"]);
const percentHeaders = new Set(["Weight_Pct", "Physical_Progress_Pct", "Planned_Utilization_Pct", "Actual_Utilization_Pct"]);
const currencyHeaders = new Set(["Budget_BAC", "Planned_Value_PV", "Earned_Value_EV", "Actual_Cost_AC", "Committed_Cost", "Forecast_Remaining", "ETC", "EAC", "Variance_at_Completion", "Cost_Variance_CV", "Schedule_Variance_SV", "Contract_Value", "Tender_Value", "Approved_Changes", "Invoiced", "Cash_Collected", "Accounts_Receivable", "Retention", "Unbilled_Revenue", "Accounts_Payable", "Accruals", "Forecast_Cost", "Potential_Cost_Exposure"]);
const ratioHeaders = new Set(["CPI", "SPI", "Exchange_Rate_to_USD"]);
const longTextHeaders = new Set(["Project_Name", "Activity_Name", "Description", "Risk_Description", "Cause", "Consequence", "Mitigation_Action"]);

const writeSheet = (spec, index) => {
  const sheet = workbook.worksheets.add(spec.name);
  const headerRow = 5;
  const firstDataRow = headerRow + 1;
  const lastDataRow = firstDataRow + spec.rows.length - 1;
  const lastCol = colName(spec.headers.length - 1);
  const columnIndex = Object.fromEntries(spec.headers.map((header, column) => [header, column]));
  const formulaHeaders = new Set(Object.keys(spec.formulas));

  sheet.showGridLines = false;
  sheet.freezePanes.freezeRows(headerRow);
  sheet.mergeCells(`A1:${lastCol}1`);
  sheet.mergeCells(`A2:${lastCol}2`);
  sheet.mergeCells(`A3:${lastCol}3`);
  sheet.mergeCells(`A4:${lastCol}4`);
  sheet.getRange("A1").values = [[spec.title]];
  sheet.getRange("A2").values = [[spec.purpose]];
  sheet.getRange("A3").values = [[spec.grain]];
  sheet.getRange("A4").values = [["INPUT CELLS: blue font | FORMULA CELLS: green fill | Dates: YYYY-MM-DD | Do not rename sheets or headers"]];
  sheet.getRange(`A${headerRow}:${lastCol}${headerRow}`).values = [spec.headers];

  const values = spec.rows.map((row) => spec.headers.map((header) => formulaHeaders.has(header) ? null : (row[header] ?? null)));
  sheet.getRange(`A${firstDataRow}:${lastCol}${lastDataRow}`).values = values;

  for (const [header, formulaFactory] of Object.entries(spec.formulas)) {
    const column = colName(columnIndex[header]);
    const formulas = spec.rows.map((_, rowOffset) => {
      const excelRow = firstDataRow + rowOffset;
      const ref = (name) => `${colName(columnIndex[name])}${excelRow}`;
      return [formulaFactory({ ref, row: excelRow })];
    });
    sheet.getRange(`${column}${firstDataRow}:${column}${lastDataRow}`).formulas = formulas;
    workbook.comments.addThread({ cell: sheet.getRange(`${column}${headerRow}`) }, "Derived formula. Do not paste manual values into this column; the website recalculates the same logic during import.");
  }

  sheet.getRange(`A1:${lastCol}1`).format = { fill: COLORS.navy, font: { bold: true, color: COLORS.white, size: 15 }, verticalAlignment: "center" };
  sheet.getRange(`A2:${lastCol}2`).format = { fill: COLORS.teal, font: { color: COLORS.white, italic: true, size: 10 }, verticalAlignment: "center" };
  sheet.getRange(`A3:${lastCol}3`).format = { fill: COLORS.tealLight, font: { color: COLORS.ink, size: 9 }, verticalAlignment: "center" };
  sheet.getRange(`A4:${lastCol}4`).format = { fill: "#F3F7F8", font: { bold: true, color: COLORS.muted, size: 9 }, verticalAlignment: "center" };
  sheet.getRange(`A${headerRow}:${lastCol}${headerRow}`).format = { fill: COLORS.navy, font: { bold: true, color: COLORS.white, size: 9 }, wrapText: true, verticalAlignment: "center", horizontalAlignment: "center", borders: { preset: "all", style: "thin", color: COLORS.line } };
  sheet.getRange(`A${firstDataRow}:${lastCol}${lastDataRow}`).format = { font: { color: COLORS.blueInput, size: 9 }, verticalAlignment: "center", borders: { preset: "all", style: "thin", color: "#E5ECEF" } };
  for (const header of formulaHeaders) {
    const column = colName(columnIndex[header]);
    sheet.getRange(`${column}${firstDataRow}:${column}${lastDataRow}`).format = { fill: COLORS.greenFill, font: { color: COLORS.greenFormula, size: 9 } };
    sheet.getRange(`${column}${headerRow}`).format = { fill: COLORS.teal, font: { bold: true, color: COLORS.white, size: 9 }, wrapText: true, horizontalAlignment: "center", verticalAlignment: "center" };
  }

  sheet.getRange("A1").format.rowHeight = 30;
  sheet.getRange("A2:A4").format.rowHeight = 20;
  sheet.getRange(`A${headerRow}`).format.rowHeight = 42;
  sheet.getRange(`A${firstDataRow}:${lastCol}${lastDataRow}`).format.rowHeight = 18;

  spec.headers.forEach((header, columnIndexValue) => {
    const column = colName(columnIndexValue);
    const width = longTextHeaders.has(header) ? 32 : dateHeaders.has(header) ? 13 : currencyHeaders.has(header) ? 16 : /(^Project_|_ID$|WBS|Account|Status|Phase|Discipline|Responsible|Owner|Resource_Name|Milestone_Name)/.test(header) ? 18 : 14;
    sheet.getRange(`${column}:${column}`).format.columnWidth = width;
    if (dateHeaders.has(header)) sheet.getRange(`${column}${firstDataRow}:${column}${lastDataRow}`).format.numberFormat = "yyyy-mm-dd";
    if (percentHeaders.has(header)) sheet.getRange(`${column}${firstDataRow}:${column}${lastDataRow}`).format.numberFormat = "0.0%";
    if (currencyHeaders.has(header)) sheet.getRange(`${column}${firstDataRow}:${column}${lastDataRow}`).format.numberFormat = "$#,##0;[Red]($#,##0);-";
    if (ratioHeaders.has(header)) sheet.getRange(`${column}${firstDataRow}:${column}${lastDataRow}`).format.numberFormat = "0.00";
  });

  for (const [header, valuesList] of Object.entries(spec.validations ?? {})) {
    const column = colName(columnIndex[header]);
    sheet.getRange(`${column}${firstDataRow}:${column}${lastDataRow}`).dataValidation = { rule: { type: "list", values: valuesList } };
  }
  for (const header of spec.wholeNumberColumns ?? []) {
    const column = colName(columnIndex[header]);
    sheet.dataValidations.add({ range: `${column}${firstDataRow}:${column}${lastDataRow}`, rule: { type: "whole", operator: "between", formula1: 1, formula2: 5 } });
  }

  const qualityColumn = columnIndex.Data_Quality === undefined ? null : colName(columnIndex.Data_Quality);
  if (qualityColumn) sheet.getRange(`${qualityColumn}${firstDataRow}:${qualityColumn}${lastDataRow}`).conditionalFormats.add("containsText", { text: "CHECK", format: { fill: COLORS.red, font: { bold: true, color: "#9C0006" } } });
  if (columnIndex.CPI !== undefined) {
    for (const header of ["CPI", "SPI"]) {
      const column = colName(columnIndex[header]);
      sheet.getRange(`${column}${firstDataRow}:${column}${lastDataRow}`).conditionalFormats.add("cellIs", { operator: "lessThan", formula: 0.95, format: { fill: COLORS.red, font: { color: "#9C0006" } } });
    }
  }
  if (columnIndex.Actual_Utilization_Pct !== undefined) {
    const column = colName(columnIndex.Actual_Utilization_Pct);
    sheet.getRange(`${column}${firstDataRow}:${column}${lastDataRow}`).conditionalFormats.add("cellIs", { operator: "greaterThan", formula: 1.05, format: { fill: COLORS.red, font: { color: "#9C0006" } } });
  }
  if (columnIndex.Risk_Level !== undefined) {
    const column = colName(columnIndex.Risk_Level);
    sheet.getRange(`${column}${firstDataRow}:${column}${lastDataRow}`).conditionalFormats.add("containsText", { text: "Critical", format: { fill: COLORS.red, font: { bold: true, color: "#9C0006" } } });
  }

  const table = sheet.tables.add(`A${headerRow}:${lastCol}${lastDataRow}`, true, `T_${String(index + 1).padStart(2, "0")}_${spec.name}`);
  table.style = "TableStyleLight9";
  table.showBandedRows = true;
  table.showFilterButton = true;
  return { sheet, lastCol, lastDataRow };
};

const writtenSheets = sheetSpecs.map(writeSheet);

for (let index = 0; index < writtenSheets.length; index += 1) {
  const { sheet } = writtenSheets[index];
  const preview = await workbook.render({ sheetName: sheetSpecs[index].name, autoCrop: "all", scale: 0.55, format: "png" });
  await fs.writeFile(path.join(qaDir, `${String(index + 1).padStart(2, "0")}_${sheetSpecs[index].name}.png`), new Uint8Array(await preview.arrayBuffer()));
}

const inspectRanges = [];
for (const spec of sheetSpecs) {
  inspectRanges.push(await workbook.inspect({ kind: "table", range: `${spec.name}!A1:H10`, include: "values,formulas", tableMaxRows: 10, tableMaxCols: 8 }));
}
const formulaErrors = await workbook.inspect({ kind: "match", searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A", options: { useRegex: true, maxResults: 100 }, summary: "Final formula error scan" });

const xlsx = await SpreadsheetFile.exportXlsx(workbook);
await xlsx.save(outputPath);

console.log(JSON.stringify({
  outputPath,
  sheets: sheetSpecs.map((spec) => ({ name: spec.name, rows: spec.rows.length, columns: spec.headers.length })),
  inspectRanges,
  formulaErrors,
}, null, 2));
