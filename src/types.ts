export type Role = 'Administrator' | 'Cost Estimator' | 'Project Cost Controller' | 'Project Planner';
export type TabId = 'home' | 'dimensions' | 'database' | 'parameters' | 'estimation' | 'projects' | 'reports';
export type NumericValue = number | '';

export interface Account {
  id: string;
  username: string;
  password: string;
  name: string;
  role: Role;
  title: string;
  projectIds?: string[];
}

export interface NotificationItem {
  id: string;
  type: 'approval' | 'performance' | 'budget' | 'info';
  title: string;
  detail: string;
  severity: 'normal' | 'warning' | 'critical';
  dismissed: boolean;
  createdAt: string;
}

export type DataRecord = Record<string, string | number | boolean | null> & { id: string };

export interface DimensionDefinition {
  id: string;
  group: string;
  name: string;
  description: string;
  columns: string[];
  rows: DataRecord[];
}

export interface DatasetDefinition {
  id: string;
  group: 'Cost Data' | 'Subcontract Data' | 'Project Data' | 'Norm Data' | 'External Data';
  name: string;
  description: string;
  columns: string[];
  rows: DataRecord[];
}

export interface HistoricalReference {
  id: string;
  project: string;
  client: string;
  industry: string;
  market: string;
  year: number;
  status: string;
  contractScope: string;
  bidValue: number;
  maPct: number;
  ePct: number;
  pPct: number;
  cPct: number;
  tiPct: number;
  hucPct: number;
  asset: string;
  component: string;
  facilityCode: string;
  weightTon: number;
  fabRateUSDPerTon: number;
  source: string;
}

export interface ComponentEstimate {
  id: string;
  asset: string;
  component: string;
  facilityCode: string;
  weight: NumericValue;
  chosenRate: NumericValue;
  medianRate: number;
  rangeMin: number;
  rangeMax: number;
}

export interface AllocationRates {
  ma: NumericValue;
  engineering: NumericValue;
  procurement: NumericValue;
  fabrication: NumericValue;
  procurementMode: 'residual' | 'manual';
}

export interface CostInputs {
  precomMode: 'percent' | 'lumpSum';
  precomPercent: NumericValue;
  precomLumpSum: NumericValue;
  maMode: 'buildUp' | 'allocation' | 'manual';
  performanceCoverage: NumericValue;
  performanceFee: NumericValue;
  projectYears: NumericValue;
  warrantyCoverage: NumericValue;
  warrantyFee: NumericValue;
  warrantyYears: NumericValue;
  marketing: NumericValue;
  pmt: NumericValue;
  officeFacility: NumericValue;
  insurance: NumericValue;
  teamBuilding: NumericValue;
  maManual: NumericValue;
  engineeringMode: 'buildUp' | 'allocation' | 'manual';
  engineeringHours: NumericValue;
  engineeringRate: NumericValue;
  software: NumericValue;
  travel: NumericValue;
  engineeringManual: NumericValue;
  procurementManual: NumericValue;
  brownfield: NumericValue;
  escalation: NumericValue;
  bdaReserve: NumericValue;
}

export interface OffshoreInputs {
  tiMode: 'percent' | 'lumpSum' | 'vessel';
  tiPercent: NumericValue;
  tiLumpSum: NumericValue;
  htvDays: NumericValue;
  htvRate: NumericValue;
  hlvDays: NumericValue;
  hlvRate: NumericValue;
  otherOffshore: NumericValue;
  hucMode: 'percent' | 'lumpSum' | 'buildUp';
  hucPercent: NumericValue;
  hucLumpSum: NumericValue;
  hucDays: NumericValue;
  hucRate: NumericValue;
  hucExternal: NumericValue;
  enabledOverride: boolean;
}

export interface CommercialInputs {
  profit: Record<string, NumericValue>;
  general: Record<string, NumericValue>;
  risk: Record<string, NumericValue>;
}

export interface DetailedCostRow {
  id: string;
  facility: string;
  costCode: string;
  category: string;
  level1: string;
  level2: string;
  level3: string;
  discipline: string;
  detail: string;
  baseFacility: string;
  qty: NumericValue;
  unit: string;
  unitRate: NumericValue;
  factor: NumericValue;
  allocation: string;
  source: string;
}

export interface Scenario {
  id: string;
  name: string;
  contingencyPct: number;
  profitPct: number;
  generalPct: number;
  riskPct: number;
}

export interface EstimationCase {
  id: string;
  name: string;
  projectName: string;
  client: string;
  portfolio: string;
  bidDue: string;
  currency: 'USD' | 'VND' | 'EUR' | 'GBP' | 'SGD';
  approach: 'Level 1 — High Level / Top-down' | 'Level 2 — Parametric' | 'Level 3 — Detailed / Bottom-up';
  scope: string;
  industry: string;
  version: number;
  status: 'Draft' | 'In Review' | 'Approved';
  updatedAt: string;
  step: 1 | 2 | 3 | 4;
  calculationBasis: 'scope' | 'analogous';
  allocations: AllocationRates;
  components: ComponentEstimate[];
  costs: CostInputs;
  offshore: OffshoreInputs;
  commercial: CommercialInputs;
  detailedRows: DetailedCostRow[];
  scenarios: Scenario[];
  benchmarkImportedAt?: string;
  scenarioImportedAt?: string;
}

export interface ProjectRecord {
  id: string;
  name: string;
  scope: string;
  portfolio: string;
  client: string;
  status: 'Bidding' | 'Executing' | 'Completed';
  effectiveDate: string;
  firstCutDate: string;
  loadoutDate: string;
  completionDate: string;
  contractPrice: number;
}

export interface WbsRow {
  id: string;
  level1: string;
  level2: string;
  jan: number;
  feb: number;
  mar: number;
  apr: number;
}

export interface BudgetRow {
  id: string;
  wbsId: string;
  costCode: string;
  costItem: string;
  unit: string;
  quantity: NumericValue;
  unitCost: NumericValue;
  profitPct: NumericValue;
}

export interface RequestRecord {
  id: string;
  date: string;
  urgency: 'Normal' | 'Urgent' | 'Very Urgent';
  department: string;
  description: string;
  value: number;
  status: 'Pending' | 'Cost Controller Approved' | 'Project Manager Approved' | 'Project Director Approved' | 'Completed' | 'Canceled' | 'Rejected';
}

export interface PaymentRecord {
  id: string;
  type: 'Payment Plan' | 'Invoice';
  name: string;
  wbsId: string;
  basis: 'Milestone' | 'Progress';
  percent: number;
  amount: number;
  status: string;
}

export interface ProjectOperations {
  wbs: WbsRow[];
  budget: BudgetRow[];
  requests: RequestRecord[];
  payments: PaymentRecord[];
}

export interface ParametersState {
  baseCurrency: string;
  fx: Record<string, number>;
  escalation: Record<string, number>;
  maTarget: number;
  engineeringTarget: number;
  precomDefault: number;
  profitLS: number;
  profitRS: number;
  profitUR: number;
  generalDefault: number;
  riskDefault: number;
  cpiWarning: number;
  budgetThreshold: number;
}

export interface AppState {
  schemaVersion: number;
  currentAccountId: string | null;
  activeTab: TabId;
  sidebarCollapsed: boolean;
  accounts: Account[];
  notifications: NotificationItem[];
  dimensions: DimensionDefinition[];
  datasets: DatasetDefinition[];
  historicalReferences: HistoricalReference[];
  estimations: EstimationCase[];
  activeEstimationId: string | null;
  projects: ProjectRecord[];
  activeProjectId: string;
  projectOperations: Record<string, ProjectOperations>;
  parameters: ParametersState;
}
