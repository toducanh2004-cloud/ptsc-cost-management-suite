import type {
  Account,
  AppState,
  BudgetRow,
  DataRecord,
  DatasetDefinition,
  DimensionDefinition,
  EstimationCase,
  HistoricalReference,
  ProjectOperations,
  ProjectRecord,
} from '../types';

const row = (id: string, values: Omit<DataRecord, 'id'>): DataRecord => ({ id, ...values });

export const accounts: Account[] = [
  { id: 'acc-admin', username: 'admin', password: 'admin123', name: 'Nguyen Van A', role: 'Administrator', title: 'Platform Administrator' },
  { id: 'acc-estimator', username: 'estimator', password: 'estimate123', name: 'Le Van D', role: 'Cost Estimator', title: 'Lead Estimator' },
  { id: 'acc-controller', username: 'controller', password: 'control123', name: 'Tran Thi C', role: 'Project Cost Controller', title: 'Senior Cost Controller', projectIds: ['LDV', 'BB1'] },
  { id: 'acc-planner', username: 'planner', password: 'plan123', name: 'Nguyen Van B', role: 'Project Planner', title: 'Project Planner', projectIds: ['LDV'] },
];

const portfolioRows = [
  ['O&G-CPP', 'Oil & Gas — Central Processing Platform', 'Central offshore hub for processing, utilities and export.'],
  ['O&G-WHP', 'Oil & Gas — Wellhead Platform', 'Offshore platform for well control and initial production handling.'],
  ['O&G-BR', 'Oil & Gas — Linked Bridge', 'Personnel access and utility routing between offshore platforms.'],
  ['O&G-LQ', 'Oil & Gas — Living Quarter', 'Accommodation, welfare and life-safety facilities.'],
  ['O&G-FPSO', 'Oil & Gas — FSO / FPSO', 'Floating processing, storage and offloading units.'],
  ['O&G-PPL', 'Oil & Gas — Subsea Pipeline', 'Subsea fluid transportation system.'],
  ['O&G-ONSHORE', 'Oil & Gas — Onshore Plants', 'Onshore processing, storage and export facilities.'],
  ['REN-OSS', 'Renewables — Offshore Substation', 'Offshore electrical collection and transmission hub.'],
  ['REN-HVDC', 'Renewables — HVAC / HVDC', 'High-voltage AC/DC transmission platform.'],
];

const scopeRows = [
  ['E', 'Engineering', 'Engineering-only package.', 'MA,E'],
  ['EP', 'Engineering & Procurement', 'Engineering and procurement package.', 'MA,E,P'],
  ['PC', 'Procurement & Construction', 'Procurement and construction package.', 'MA,P,C'],
  ['pC', 'Bulk Procurement & Construction', 'Limited procurement plus construction and load-out.', 'MA,P,C'],
  ['ePC', 'Follow-on Engineering, Procurement & Construction', 'Limited engineering, bulk procurement, construction and load-out.', 'MA,E,P,C'],
  ['EPC', 'Engineering, Procurement & Construction', 'Turnkey EPC through load-out; excludes offshore T&I.', 'MA,E,P,C'],
  ['EPCI', 'EPC + Transport & Installation', 'EPC plus offshore transport and installation.', 'MA,E,P,C,TI'],
  ['EPCIC', 'EPCI + Hook-up & Commissioning', 'Full offshore delivery through operational readiness.', 'MA,E,P,C,TI,HUC'],
  ['EPCIC-BF', 'EPCIC + Brownfield', 'EPCIC with live-plant modification and tie-in.', 'MA,E,P,C,TI,HUC,BF'],
  ['CUSTOM', 'Custom', 'User-defined active bucket configuration.', 'MA,E,P,C'],
];

const disciplineRows = [
  ['STR', 'Structural'], ['PIP', 'Piping'], ['ELE', 'Electrical'], ['ICS', 'Instrumentation & Control'],
  ['TEL', 'Telecommunication'], ['MEC', 'Mechanical'], ['PRE', 'Onshore Pre-commissioning'], ['F&G', 'Fire & Gas'],
  ['HVAC', 'Heating, Ventilation & Air Conditioning'], ['ARCH', 'Architectural'], ['CIV', 'Civil'],
];

export const projects: ProjectRecord[] = [
  { id: 'LDV', name: 'Lac Da Vang CPP', scope: 'EPCIC', portfolio: 'O&G-CPP', client: 'NOC Energy', status: 'Executing', effectiveDate: '2025-01-15', firstCutDate: '2025-07-01', loadoutDate: '2027-03-15', completionDate: '2027-08-31', contractPrice: 428_000_000 },
  { id: 'BB1', name: 'Block B — EPCI #1', scope: 'EPCI', portfolio: 'O&G-WHP', client: 'Southern Gas JV', status: 'Executing', effectiveDate: '2025-05-01', firstCutDate: '2025-11-10', loadoutDate: '2027-11-30', completionDate: '2028-04-30', contractPrice: 296_000_000 },
  { id: 'BB2', name: 'Block B — EPCI #2', scope: 'EPCI', portfolio: 'O&G-WHP', client: 'Southern Gas JV', status: 'Bidding', effectiveDate: '2026-12-01', firstCutDate: '2027-04-10', loadoutDate: '2029-01-20', completionDate: '2029-06-30', contractPrice: 238_000_000 },
  { id: 'STT', name: 'Su Tu Trang Phase 2B', scope: 'EPCIC-BF', portfolio: 'O&G-BR', client: 'Offshore Delta Co.', status: 'Bidding', effectiveDate: '2026-11-15', firstCutDate: '2027-02-15', loadoutDate: '2028-08-30', completionDate: '2029-01-31', contractPrice: 182_000_000 },
];

export const dimensions: DimensionDefinition[] = [
  { id: 'portfolio', group: 'Core', name: 'Portfolio', description: 'Strategic project and program groupings.', columns: ['Portfolio ID', 'Portfolio Name', 'Description'], rows: portfolioRows.map((r) => row(r[0], { 'Portfolio ID': r[0], 'Portfolio Name': r[1], Description: r[2] })) },
  { id: 'scope', group: 'Core', name: 'Scope', description: 'Canonical contract execution scopes and active buckets.', columns: ['Scope ID', 'Scope Name', 'Description', 'Active Buckets'], rows: scopeRows.map((r) => row(r[0], { 'Scope ID': r[0], 'Scope Name': r[1], Description: r[2], 'Active Buckets': r[3] })) },
  { id: 'industry', group: 'Core', name: 'Industry', description: 'Top-level industry taxonomy.', columns: ['Industry ID', 'Industry Name'], rows: ['Oil & Gas', 'Renewable Energy', 'Onshore'].map((x, i) => row(`IND-${i + 1}`, { 'Industry ID': `IND-${i + 1}`, 'Industry Name': x })) },
  { id: 'asset', group: 'Core', name: 'Asset Type', description: 'Asset library by industry.', columns: ['Asset ID', 'Industry', 'Asset Name'], rows: [['WHP', 'Oil & Gas'], ['CPP', 'Oil & Gas'], ['LQ', 'Oil & Gas'], ['FPSO/FSO', 'Oil & Gas'], ['OSS', 'Renewable Energy'], ['WTG', 'Renewable Energy'], ['Process Plant', 'Onshore'], ['Tank Farm', 'Onshore']].map((x, i) => row(`AST-${i + 1}`, { 'Asset ID': `AST-${i + 1}`, Industry: x[1], 'Asset Name': x[0] })) },
  { id: 'component', group: 'Core', name: 'Component', description: 'Estimating and benchmarking component taxonomy.', columns: ['Component ID', 'Asset', 'Component Name', 'Facility Code'], rows: [['TS', 'CPP', 'Topsides'], ['JK', 'CPP', 'Jacket'], ['PL', 'CPP', 'Piles'], ['BR', 'WHP', 'Bridge'], ['MONO', 'WTG', 'Monopile'], ['TP', 'WTG', 'Transition Piece'], ['MOD', 'Process Plant', 'Process Module'], ['PIPE', 'Process Plant', 'Pipe Rack']].map((x) => row(x[0], { 'Component ID': x[0], Asset: x[1], 'Component Name': x[2], 'Facility Code': x[0] })) },
  { id: 'project', group: 'Project taxonomy', name: 'Project Registry', description: 'Canonical project master records.', columns: ['Project ID', 'Project Name', 'Client', 'Portfolio', 'Scope', 'Status'], rows: projects.map((x) => row(x.id, { 'Project ID': x.id, 'Project Name': x.name, Client: x.client, Portfolio: x.portfolio, Scope: x.scope, Status: x.status })) },
  { id: 'structure', group: 'Project taxonomy', name: 'Structure Type', description: 'Reusable structure classifications.', columns: ['Structure ID', 'Structure Type', 'Description'], rows: [['TS', 'Topside'], ['JK', 'Jacket'], ['PL', 'Piles'], ['MOD', 'Brownfield Modification'], ['BR', 'Linked Bridge'], ['FL', 'Flare Tower']].map((x) => row(x[0], { 'Structure ID': x[0], 'Structure Type': x[1], Description: `${x[1]} structure classification` })) },
  { id: 'facility', group: 'Project taxonomy', name: 'Facility', description: 'Project-specific facility instances and weights.', columns: ['Project ID', 'Facility ID', 'Facility Name', 'Type', 'Weight ton'], rows: [row('LDV-TS', { 'Project ID': 'LDV', 'Facility ID': 'LDV-TS', 'Facility Name': 'CPP Topsides', Type: 'TS', 'Weight ton': 18_600 }), row('LDV-JK', { 'Project ID': 'LDV', 'Facility ID': 'LDV-JK', 'Facility Name': 'CPP Jacket', Type: 'JK', 'Weight ton': 12_400 }), row('LDV-PL', { 'Project ID': 'LDV', 'Facility ID': 'LDV-PL', 'Facility Name': 'CPP Piles', Type: 'PL', 'Weight ton': 5_800 }), row('BB1-WHP', { 'Project ID': 'BB1', 'Facility ID': 'BB1-WHP', 'Facility Name': 'WHP Topsides', Type: 'TS', 'Weight ton': 9_200 })] },
  { id: 'discipline', group: 'Cost taxonomy', name: 'Discipline', description: 'Engineering and delivery disciplines.', columns: ['Discipline ID', 'Discipline Name'], rows: disciplineRows.map((x) => row(x[0], { 'Discipline ID': x[0], 'Discipline Name': x[1] })) },
  { id: 'cost-code', group: 'Cost taxonomy', name: 'Cost Code', description: 'Company-wide cost breakdown structure.', columns: ['Cost Code ID', 'Cost Category', 'Control Entity', 'Level 1', 'Level 2', 'Level 3'], rows: ['Office & Facility', 'PMT', 'Engineering', 'Fabrication Subcontract', 'Fab Prelim', 'Procurement', 'Fabrication', 'Onshore Precom', 'T&I', 'HUC', 'Brownfield/Modification', 'Profit & Overhead', 'Change Order'].map((x, i) => row(`CC-${String(i + 1).padStart(3, '0')}`, { 'Cost Code ID': `CC-${String(i + 1).padStart(3, '0')}`, 'Cost Category': x, 'Control Entity': i < 11 ? 'BDA' : 'Company', 'Level 1': x, 'Level 2': '', 'Level 3': '' })) },
  { id: 'compensation', group: 'Cost taxonomy', name: 'Compensation Type', description: 'Commercial pricing and payment basis.', columns: ['Compensation ID', 'Name', 'Description'], rows: [row('LS', { 'Compensation ID': 'LS', Name: 'Lump Sum', Description: 'Fixed price contract' }), row('RS', { 'Compensation ID': 'RS', Name: 'Reimbursable', Description: 'Cost plus fee arrangement' }), row('UR', { 'Compensation ID': 'UR', Name: 'Unit Rate', Description: 'Payment based on measured quantities' }), row('DX', { 'Compensation ID': 'DX', Name: 'Indexation', Description: 'Contractual economic-index adjustment' })] },
  { id: 'department', group: 'Organization', name: 'Department', description: 'Internal organization units.', columns: ['Dept ID', 'Dept Name'], rows: [row('P.PTKD', { 'Dept ID': 'P.PTKD', 'Dept Name': 'Business Development' }), row('P.TCKT', { 'Dept ID': 'P.TCKT', 'Dept Name': 'Finance & Accounting' })] },
  { id: 'personnel', group: 'Organization', name: 'Personnel', description: 'Demo cost-control personnel directory.', columns: ['Account', 'Name', 'Title', 'Role'], rows: accounts.map((x) => row(x.id, { Account: `${x.username}@demo.local`, Name: x.name, Title: x.title, Role: x.role })) },
  { id: 'client', group: 'Organization', name: 'Client', description: 'Past, current and prospective clients.', columns: ['Client ID', 'Client Name', 'Location'], rows: [row('CL-001', { 'Client ID': 'CL-001', 'Client Name': 'NOC Energy', Location: 'Vietnam' }), row('CL-002', { 'Client ID': 'CL-002', 'Client Name': 'Southern Gas JV', Location: 'Vietnam' }), row('CL-003', { 'Client ID': 'CL-003', 'Client Name': 'Offshore Delta Co.', Location: 'Singapore' }), row('CL-004', { 'Client ID': 'CL-004', 'Client Name': 'North Sea Renewables', Location: 'United Kingdom' })] },
  { id: 'subcontractor', group: 'Organization', name: 'Subcontractor', description: 'Synthetic vendor and subcontractor directory.', columns: ['Sub ID', 'Sub Name', 'Location', 'Contact', 'Description'], rows: [row('SUB-01', { 'Sub ID': 'SUB-01', 'Sub Name': 'Blue Harbor Marine', Location: 'Singapore', Contact: 'tender@demo.local', Description: 'Marine transport services' }), row('SUB-02', { 'Sub ID': 'SUB-02', 'Sub Name': 'Delta Steel Works', Location: 'Vietnam', Contact: 'estimating@demo.local', Description: 'Structural fabrication' }), row('SUB-03', { 'Sub ID': 'SUB-03', 'Sub Name': 'Northstar Engineering', Location: 'Malaysia', Contact: 'proposals@demo.local', Description: 'Engineering services' })] },
];

const simpleDataset = (id: string, group: DatasetDefinition['group'], name: string, category: string, count = 10): DatasetDefinition => ({
  id, group, name, description: `${name} repository with traceable demo source records.`,
  columns: ['Record ID', 'Item', 'Category', 'Unit', 'Currency', 'Unit Cost', 'Market', 'Effective Date', 'Source'],
  rows: Array.from({ length: count }, (_, i) => row(`${id.toUpperCase()}-${String(i + 1).padStart(3, '0')}`, { 'Record ID': `${id.toUpperCase()}-${String(i + 1).padStart(3, '0')}`, Item: `${category} item ${i + 1}`, Category: category, Unit: i % 2 ? 'hour' : 'lot', Currency: 'USD', 'Unit Cost': 45 + i * 17, Market: ['Vietnam', 'Singapore', 'Malaysia'][i % 3], 'Effective Date': `202${4 + (i % 3)}-0${(i % 9) + 1}-01`, Source: `Demo quotation DQ-${100 + i}` })),
});

export const datasets: DatasetDefinition[] = [
  simpleDataset('manpower', 'Cost Data', 'Manpower Cost', 'Personnel'),
  simpleDataset('consumables', 'Cost Data', 'Consumables Cost', 'Consumable'),
  simpleDataset('tools', 'Cost Data', 'Tools & Equipment Cost', 'Equipment'),
  simpleDataset('yard', 'Cost Data', 'Fab & Yard Service Cost', 'Yard Service'),
  simpleDataset('fab-sub', 'Subcontract Data', 'Fab Subcontracts', 'Fabrication Subcontract', 8),
  simpleDataset('eng-sub', 'Subcontract Data', 'Engineering Subcontracts', 'Engineering Subcontract', 8),
  simpleDataset('ti-sub', 'Subcontract Data', 'T&I Subcontracts', 'T&I Subcontract', 8),
  simpleDataset('loadout-sub', 'Subcontract Data', 'Loadout & Jacking Subcontracts', 'Loadout', 8),
  simpleDataset('huc-sub', 'Subcontract Data', 'HUC Subcontracts', 'HUC Subcontract', 8),
  simpleDataset('jacket-norm', 'Norm Data', 'Jacket Structure Norm', 'Structural Norm', 10),
  simpleDataset('topside-structure', 'Norm Data', 'Topside Structure Norm', 'Structural Norm', 10),
  simpleDataset('topside-piping', 'Norm Data', 'Topside Piping Norm', 'Piping Norm', 10),
  simpleDataset('topside-ei', 'Norm Data', 'Topside E&I Norm', 'E&I Norm', 10),
  simpleDataset('painting', 'Norm Data', 'Topside Painting Norm', 'Painting Norm', 10),
  simpleDataset('inflation', 'External Data', 'Inflation Indices', 'Index', 8),
  simpleDataset('steel', 'External Data', 'Steel Indices', 'Index', 8),
  simpleDataset('fx', 'External Data', 'Currency Exchange Rates', 'FX', 8),
];

const clients = ['NOC Energy', 'Southern Gas JV', 'Offshore Delta Co.', 'North Sea Renewables'];
const assets = ['CPP', 'WHP', 'OSS', 'Process Plant'];
const components = ['Topsides', 'Jacket', 'Piles', 'Bridge'];
const eligibleScopes = ['E', 'EP', 'PC', 'pC', 'ePC', 'EPC', 'EPCI', 'EPCIC'];

export const historicalReferences: HistoricalReference[] = Array.from({ length: 52 }, (_, i) => {
  const cPct = i % 6 === 0 ? 0 : 35 + (i % 12);
  const maPct = 12 + (i % 4);
  const ePct = 5 + (i % 4);
  const pPct = Math.max(0, 100 - maPct - ePct - cPct);
  return {
    id: `REF-${String(i + 1).padStart(3, '0')}`,
    project: `Synthetic Project ${String(i + 1).padStart(2, '0')}`,
    client: clients[i % clients.length],
    industry: i % 5 === 3 ? 'Renewable Energy' : i % 5 === 4 ? 'Onshore' : 'Oil & Gas',
    market: ['Vietnam', 'Southeast Asia', 'North Sea'][i % 3],
    year: 2018 + (i % 9),
    status: i % 4 === 0 ? 'Bidding' : 'Completed',
    contractScope: eligibleScopes[i % eligibleScopes.length],
    bidValue: 35_000_000 + i * 4_750_000,
    maPct, ePct, pPct, cPct,
    tiPct: i % 4 === 0 ? 11 : 0,
    hucPct: i % 7 === 0 ? 6 : 0,
    asset: assets[i % assets.length],
    component: components[i % components.length],
    facilityCode: ['TS', 'JK', 'PL', 'BR'][i % 4],
    weightTon: 2_500 + i * 310,
    fabRateUSDPerTon: 4_200 + (i % 13) * 240,
    source: `Demo estimate archive / REF-${String(i + 1).padStart(3, '0')}`,
  };
});

const commercialDefaults = () => ({
  profit: { MA: 7, E: 7, P: 5, C: 7, TI: 7, HUC: 7, BF: 7 },
  general: { MA: 3.5, E: 3.5, P: 3.5, C: 3.5, TI: 3.5, HUC: 3.5, BF: 3.5 },
  risk: { MA: 2.5, E: 2.5, P: 2.5, C: 2.5, TI: 2.5, HUC: 2.5, BF: 2.5 },
});

export const makeEstimation = (index = 0): EstimationCase => ({
  id: `EST-${String(index + 1).padStart(3, '0')}`,
  name: index === 0 ? 'LDV CPP — Commercial Estimate' : `Demo Bid Estimate ${index + 1}`,
  projectName: index === 0 ? 'Lac Da Vang CPP' : `Synthetic Bid Package ${index + 1}`,
  client: clients[index % clients.length],
  portfolio: portfolioRows[index % portfolioRows.length][0],
  bidDue: `2026-${String(9 + (index % 3)).padStart(2, '0')}-${String(12 + index).padStart(2, '0')}`,
  currency: 'USD',
  approach: index % 3 === 1 ? 'Level 2 — Parametric' : index % 3 === 2 ? 'Level 3 — Detailed / Bottom-up' : 'Level 1 — High Level / Top-down',
  scope: index % 4 === 0 ? 'EPCIC' : index % 4 === 1 ? 'EPC' : index % 4 === 2 ? 'ePC' : 'EPCIC-BF',
  industry: index % 5 === 3 ? 'Renewable Energy' : 'Oil & Gas',
  version: 1,
  status: index % 3 === 0 ? 'In Review' : 'Draft',
  updatedAt: `2026-08-${String(10 - (index % 8)).padStart(2, '0')}T08:30:00.000Z`,
  step: 1,
  calculationBasis: 'scope',
  allocations: { ma: 14, engineering: 7, procurement: 39, fabrication: 40, procurementMode: 'residual' },
  components: [
    { id: `CMP-${index}-TS`, asset: index % 4 === 1 ? 'WHP' : 'CPP', component: 'Topsides', facilityCode: 'TS', weight: 18_600 + index * 250, chosenRate: 6_150 + index * 75, medianRate: 5_980, rangeMin: 4_700, rangeMax: 7_300 },
    { id: `CMP-${index}-JK`, asset: index % 4 === 1 ? 'WHP' : 'CPP', component: 'Jacket', facilityCode: 'JK', weight: 12_400 + index * 190, chosenRate: 5_250 + index * 55, medianRate: 5_100, rangeMin: 4_300, rangeMax: 6_200 },
    { id: `CMP-${index}-PL`, asset: index % 4 === 1 ? 'WHP' : 'CPP', component: 'Piles', facilityCode: 'PL', weight: 5_800 + index * 90, chosenRate: 4_450 + index * 40, medianRate: 4_320, rangeMin: 3_800, rangeMax: 5_200 },
  ],
  costs: {
    precomMode: 'percent', precomPercent: 2.5, precomLumpSum: '', maMode: 'allocation', performanceCoverage: 10, performanceFee: 1, projectYears: 2.5,
    warrantyCoverage: 10, warrantyFee: 1, warrantyYears: 1, marketing: 150_000, pmt: 12_000_000, officeFacility: 3_200_000, insurance: 1_800_000,
    teamBuilding: 220_000, maManual: '', engineeringMode: 'allocation', engineeringHours: 240_000, engineeringRate: 65, software: 1_200_000, travel: 750_000,
    engineeringManual: '', procurementManual: '', brownfield: 8_500_000, escalation: 2.2, bdaReserve: 1.5,
  },
  offshore: { tiMode: 'vessel', tiPercent: 12, tiLumpSum: '', htvDays: 18, htvRate: 235_000, hlvDays: 12, hlvRate: 410_000, otherOffshore: 3_200_000, hucMode: 'buildUp', hucPercent: 6, hucLumpSum: '', hucDays: 45, hucRate: 185_000, hucExternal: 2_500_000, enabledOverride: false },
  commercial: commercialDefaults(),
  detailedRows: [
    { id: `DET-${index}-0`, facility: 'All', costCode: 'CC-002', category: 'M&A', level1: 'PMT', level2: 'Project Management', level3: 'Project Team', discipline: 'PMT', detail: 'Project management team', baseFacility: 'LDV-TS', qty: 30, unit: 'month', unitRate: 420_000, factor: 1, allocation: 'MA', source: 'Demo PMT norm' },
    { id: `DET-${index}-E`, facility: 'All', costCode: 'CC-003', category: 'Engineering', level1: 'Engineering', level2: 'Detailed Engineering', level3: 'Multi-discipline', discipline: 'ENG', detail: 'Detailed engineering services', baseFacility: 'LDV-TS', qty: 240_000, unit: 'hour', unitRate: 65, factor: 1, allocation: 'E', source: 'Demo manpower rate' },
    { id: `DET-${index}-1`, facility: 'TS', costCode: 'CC-007', category: 'Fabrication', level1: 'Fabrication', level2: 'Structural', level3: 'Primary Steel', discipline: 'STR', detail: 'Structural fabrication', baseFacility: 'LDV-TS', qty: 18_600, unit: 'ton', unitRate: 4_800, factor: 1, allocation: 'C', source: 'Demo yard norm' },
    { id: `DET-${index}-2`, facility: 'TS', costCode: 'CC-006', category: 'Procurement', level1: 'Procurement', level2: 'Equipment', level3: 'Mechanical', discipline: 'MEC', detail: 'Mechanical packages', baseFacility: 'LDV-TS', qty: 1, unit: 'lot', unitRate: 28_000_000, factor: 1.05, allocation: 'P', source: 'Demo quote' },
  ],
  scenarios: [
    { id: `SCN-${index}-BASE`, name: 'Base', contingencyPct: 0, profitPct: 7, generalPct: 3.5, riskPct: 2.5 },
    { id: `SCN-${index}-TARGET`, name: 'Target', contingencyPct: -1.5, profitPct: 5.5, generalPct: 3.2, riskPct: 2 },
    { id: `SCN-${index}-RISK`, name: 'Risk', contingencyPct: 4, profitPct: 9, generalPct: 4, riskPct: 4 },
  ],
});

const budgetSeed: BudgetRow[] = [
  { id: 'BGT-001', wbsId: 'WBS-E', costCode: 'CC-003', costItem: 'Detailed engineering services', unit: 'hour', quantity: 240_000, unitCost: 65, profitPct: 7 },
  { id: 'BGT-002', wbsId: 'WBS-P', costCode: 'CC-006', costItem: 'Mechanical equipment packages', unit: 'lot', quantity: 1, unitCost: 62_000_000, profitPct: 5 },
  { id: 'BGT-003', wbsId: 'WBS-C', costCode: 'CC-007', costItem: 'Yard fabrication works', unit: 'ton', quantity: 36_800, unitCost: 4_950, profitPct: 7 },
];

const operationsFor = (projectId: string): ProjectOperations => ({
  wbs: [
    { id: 'WBS-E', level1: 'Engineering', level2: 'Detailed Engineering', jan: 25, feb: 25, mar: 30, apr: 20 },
    { id: 'WBS-P', level1: 'Procurement', level2: 'Long-lead Equipment', jan: 10, feb: 25, mar: 35, apr: 30 },
    { id: 'WBS-C', level1: 'Construction', level2: 'Yard Fabrication', jan: 0, feb: 20, mar: 35, apr: 45 },
  ],
  budget: budgetSeed.map((x) => ({ ...x, id: `${projectId}-${x.id}` })),
  requests: [
    { id: `${projectId}-REQ-452`, date: '2026-08-08', urgency: 'Urgent', department: 'P.TCKT', description: 'Approve additional fabrication consumables', value: 485_000, status: 'Pending' },
    { id: `${projectId}-REQ-431`, date: '2026-07-29', urgency: 'Normal', department: 'P.PTKD', description: 'Engineering travel authorization', value: 72_000, status: 'Cost Controller Approved' },
  ],
  payments: [
    { id: `${projectId}-PAY-01`, type: 'Payment Plan', name: 'Engineering first cut', wbsId: 'WBS-E', basis: 'Milestone', percent: 15, amount: 2_503_800, status: 'Planned' },
    { id: `${projectId}-PAY-02`, type: 'Payment Plan', name: 'Fabrication progress #1', wbsId: 'WBS-C', basis: 'Progress', percent: 10, amount: 19_485_180, status: 'Planned' },
    { id: `${projectId}-IVC-01`, type: 'Invoice', name: 'IVC-2026-001', wbsId: 'WBS-E', basis: 'Milestone', percent: 10, amount: 1_669_200, status: 'Submitted' },
    { id: `${projectId}-IVC-02`, type: 'Invoice', name: 'IVC-2026-002', wbsId: 'WBS-P', basis: 'Progress', percent: 5, amount: 3_255_000, status: 'Draft' },
  ],
});

export const initialState = (): AppState => ({
  schemaVersion: 1,
  currentAccountId: null,
  activeTab: 'home',
  sidebarCollapsed: false,
  accounts,
  notifications: [
    { id: 'N-001', type: 'approval', title: 'Request pending', detail: 'Approval required for Budget ID #452.', severity: 'critical', dismissed: false, createdAt: '2026-08-10T08:00:00Z' },
    { id: 'N-002', type: 'performance', title: 'CPI is below 1', detail: 'Performance alert for Project LDV CPP.', severity: 'warning', dismissed: false, createdAt: '2026-08-10T07:30:00Z' },
    { id: 'N-003', type: 'budget', title: 'Budget amount exceeds', detail: 'Threshold alert for Budget ID #882.', severity: 'critical', dismissed: false, createdAt: '2026-08-09T16:20:00Z' },
  ],
  dimensions,
  datasets,
  historicalReferences,
  estimations: Array.from({ length: 10 }, (_, i) => makeEstimation(i)),
  activeEstimationId: null,
  projects,
  activeProjectId: 'LDV',
  projectOperations: Object.fromEntries(projects.map((p) => [p.id, operationsFor(p.id)])),
  parameters: {
    baseCurrency: 'USD', fx: { USD: 1, VND: 25_450, EUR: 0.92, GBP: 0.79, SGD: 1.34 },
    escalation: { Personnel: 4.5, Material: 3.8, Consumables: 3.2, Services: 4.1, Tools: 3.5, Other: 2.8 },
    maTarget: 14, engineeringTarget: 7, precomDefault: 2.5, profitLS: 7, profitRS: 5, profitUR: 5,
    generalDefault: 3.5, riskDefault: 2.5, cpiWarning: 0.95, budgetThreshold: 10,
  },
});
