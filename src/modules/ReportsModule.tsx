import {
  Activity, AlertTriangle, ArrowLeft, BarChart3, CalendarDays, CheckCircle2, ChevronRight,
  CircleDollarSign, Download, FileCheck2, Gauge, Layers3, LineChart as LineChartIcon, ListChecks,
  RotateCcw, ShieldAlert, TrendingDown, Upload, Users,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ReferenceLine,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { Badge, Button, Panel, SectionHeading } from '../components/ui';
import {
  filterReportProject, projectControlSheets, reportDisciplineFilters, reportInputFields, reportPhaseFilters,
  reportScopes, type FlowStatus, type ReportProjectData,
} from '../data/reportSeed';
import { parseProjectControlsWorkbook, WorkbookValidationError, type WorkbookImportResult } from '../lib/reportWorkbook';

type ReportId = keyof typeof reportInputFields;
type ReportDefinition = {
  id: ReportId;
  number: number;
  title: string;
  question: string;
  icon: typeof BarChart3;
  accent: string;
};

const REPORTS: ReportDefinition[] = [
  { id: 'gantt', number: 1, title: 'Gantt Chart', question: 'Schedule tổng thể từ Engineering đến T&I / HUC', icon: BarChart3, accent: '#2f78b7' },
  { id: 'burndown', number: 2, title: 'Burndown Chart', question: 'Khối lượng công việc còn lại đang giảm đúng kế hoạch?', icon: TrendingDown, accent: '#008f95' },
  { id: 'evm', number: 3, title: 'EVM Chart', question: 'Dự án ahead/behind schedule, under/over budget?', icon: LineChartIcon, accent: '#7557a5' },
  { id: 'budget', number: 4, title: 'Budget vs Actual', question: 'Cost performance theo EPC phase / package', icon: CircleDollarSign, accent: '#ed9b40' },
  { id: 'resource', number: 5, title: 'Resource Utilization', question: 'Team đang overload hay under-utilized?', icon: Users, accent: '#287f68' },
  { id: 'risk', number: 6, title: 'Risk Heat Map', question: 'Top project risks nào cần PM xử lý?', icon: ShieldAlert, accent: '#df5b51' },
  { id: 'progress', number: 7, title: 'Project Progress Dashboard', question: 'Project Director nhìn toàn cảnh dự án trên một trang', icon: Gauge, accent: '#173f5f' },
  { id: 'milestone', number: 8, title: 'Milestone Trend Analysis', question: 'Milestone có trượt dần qua các kỳ báo cáo?', icon: CalendarDays, accent: '#b36a2e' },
  { id: 'flow', number: 9, title: 'Cumulative Flow Diagram', question: 'Work đang nghẽn ở bước review / vendor / QA-QC nào?', icon: Layers3, accent: '#08747c' },
];

const tooltipStyle = { border: '1px solid #b8cbd3', borderRadius: 0, fontSize: 11 };
const DAY = 86_400_000;
const fmtDate = (date: string) => new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: '2-digit' }).format(new Date(`${date}T00:00:00Z`));
const fmtMoney = (value: number) => {
  const sign = value < 0 ? '-' : '';
  const absolute = Math.abs(value);
  return absolute >= 1_000_000 ? `${sign}$${(absolute / 1_000_000).toFixed(1)}m` : `${sign}$${Math.round(absolute / 1000)}k`;
};
const fmtNumber = (value: number) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(value);
const daysBetween = (from: string, to: string) => Math.round((new Date(`${to}T00:00:00Z`).getTime() - new Date(`${from}T00:00:00Z`).getTime()) / DAY);
const healthTone = (value: number) => value >= 1 ? 'green' : value >= .95 ? 'amber' : 'red';

export const ReportsModule = () => {
  const importInputRef = useRef<HTMLInputElement>(null);
  const [scopes, setScopes] = useState<ReportProjectData[]>(reportScopes);
  const [importState, setImportState] = useState<{ kind: 'demo' | 'loading' | 'success' | 'error'; fileName?: string; result?: WorkbookImportResult; messages?: string[] }>({ kind: 'demo' });
  const [projectId, setProjectId] = useState('ALL');
  const [phase, setPhase] = useState('All phases');
  const [discipline, setDiscipline] = useState('All disciplines');
  const [activeReport, setActiveReport] = useState<ReportId | null>(null);
  const activeProjects = scopes.filter((item) => item.id !== 'ALL');
  const baseProject = scopes.find((item) => item.id === projectId) ?? scopes[0];
  const project = useMemo(() => filterReportProject(baseProject, phase, discipline), [baseProject, phase, discipline]);
  const portfolioProjectViews = useMemo(() => activeProjects.map((item) => filterReportProject(item, phase, discipline)), [activeProjects, phase, discipline]);
  const sourceLabel = importState.kind === 'success' ? importState.fileName ?? 'Imported Excel workbook' : 'PM dummy database v1.0';

  const importWorkbook = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setImportState({ kind: 'loading', fileName: file.name });
    try {
      const result = parseProjectControlsWorkbook(await file.arrayBuffer());
      setScopes(result.scopes);
      setProjectId('ALL');
      setPhase('All phases');
      setDiscipline('All disciplines');
      setImportState({ kind: 'success', fileName: file.name, result });
    } catch (error) {
      const messages = error instanceof WorkbookValidationError ? error.details : [error instanceof Error ? error.message : 'Unable to read this workbook.'];
      setImportState({ kind: 'error', fileName: file.name, messages });
    } finally {
      event.target.value = '';
    }
  };

  const resetDemoData = () => {
    setScopes(reportScopes);
    setProjectId('ALL');
    setPhase('All phases');
    setDiscipline('All disciplines');
    setImportState({ kind: 'demo' });
  };

  if (activeReport) return <ReportWorkspace reportId={activeReport} project={project} scopes={scopes} sourceLabel={sourceLabel} phase={phase} discipline={discipline} onPhaseChange={(value) => { setPhase(value); setDiscipline('All disciplines'); }} onDisciplineChange={setDiscipline} onReportChange={setActiveReport} onProjectChange={(value) => { setProjectId(value); setPhase('All phases'); setDiscipline('All disciplines'); }} onBack={() => setActiveReport(null)} />;

  const latestEvm = project.evm.at(-1);
  const spi = latestEvm?.pv ? latestEvm.ev / latestEvm.pv : 0;
  const cpi = latestEvm?.ac ? latestEvm.ev / latestEvm.ac : 0;
  const highRisks = project.risks.filter((risk) => risk.score >= 15).length;

  return <div className="module-page reports-page">
    <SectionHeading
      eyebrow="Project Management reporting"
      title="PM Reporting Center"
      description="Cùng một concept 9 báo cáo Project Controls cho toàn công ty hoặc drill-down từng dự án EPC/EPCI."
      actions={<label className="report-project-select"><span>Reporting scope</span><select aria-label="Active report scope" value={projectId} onChange={(event) => { setProjectId(event.target.value); setPhase('All phases'); setDiscipline('All disciplines'); }}>{scopes.map((item) => <option key={item.id} value={item.id}>{item.shortName}</option>)}</select></label>}
    />

    <section className={`report-import-hub report-import-hub--${importState.kind}`} aria-live="polite">
      <input ref={importInputRef} type="file" accept=".xlsx,.xls" onChange={importWorkbook} hidden aria-label="Project Controls Excel workbook" />
      <div className="report-import-hub__status">
        <span>{importState.kind === 'success' ? <FileCheck2 size={20} /> : <Upload size={20} />}</span>
        <div>
          <strong>{importState.kind === 'success' ? `${importState.fileName} connected` : importState.kind === 'loading' ? `Validating ${importState.fileName}…` : importState.kind === 'error' ? 'Workbook validation failed' : 'Excel → 7-sheet semantic model → 9 reports'}</strong>
          <small>{importState.kind === 'success' ? `${activeProjects.length} projects · ${Object.values(importState.result?.rowCounts ?? {}).reduce((sum, value) => sum + value, 0).toLocaleString()} source rows · all charts refreshed` : importState.kind === 'error' ? importState.messages?.join(' ') : 'Download the governed template, update blue input cells, then import it to cross-filter the whole company or drill into one project.'}</small>
        </div>
      </div>
      {importState.kind === 'success' && <div className="report-import-hub__counts">{Object.entries(importState.result?.rowCounts ?? {}).map(([sheet, count]) => <span key={sheet}><strong>{count}</strong>{sheet.replaceAll('_', ' ')}</span>)}</div>}
      <div className="report-import-hub__actions">
        <a className="button button--secondary" href="/templates/PTSC_MC_Project_Controls_Input_Template.xlsx" download><Download size={14} />Excel template</a>
        <Button variant="primary" onClick={() => importInputRef.current?.click()} disabled={importState.kind === 'loading'}><Upload size={14} />{importState.kind === 'loading' ? 'Validating…' : 'Import & refresh'}</Button>
        {importState.kind !== 'demo' && <Button variant="ghost" onClick={resetDemoData}><RotateCcw size={14} />Reset demo</Button>}
      </div>
      {importState.kind === 'success' && Boolean(importState.result?.warnings.length) && <details><summary>{importState.result!.warnings.length} data-quality notes</summary><ul>{importState.result!.warnings.map((warning) => <li key={warning}>{warning}</li>)}</ul></details>}
    </section>

    <GlobalReportFilters phase={phase} discipline={discipline} onPhaseChange={(value) => { setPhase(value); setDiscipline('All disciplines'); }} onDisciplineChange={setDiscipline} />

    <section className="report-command-strip" aria-label="Project reporting summary">
      <div className="report-command-strip__identity"><span className="eyebrow">Reporting cut-off · {fmtDate(project.reportingDate)}</span><strong>{project.name}</strong><small>{project.client} · {project.scope} · USD</small></div>
      <Metric label="Overall progress" value={`${project.progress.overallProgress}%`} detail={`${project.progress.plannedProgress}% planned`} tone={project.progress.overallProgress >= project.progress.plannedProgress ? 'green' : 'amber'} />
      <Metric label="Schedule index" value={spi.toFixed(2)} detail={spi >= 1 ? 'Ahead of plan' : 'Behind plan'} tone={healthTone(spi)} />
      <Metric label="Cost index" value={cpi.toFixed(2)} detail={cpi >= 1 ? 'Under budget' : 'Over budget'} tone={healthTone(cpi)} />
      <Metric label="Critical risks" value={String(highRisks)} detail={`${project.risks.length} open risks`} tone={highRisks > 2 ? 'red' : highRisks ? 'amber' : 'green'} />
    </section>

    {project.id === 'ALL' && <CompanyPortfolioOverview projects={portfolioProjectViews} onOpenProject={(id) => { setProjectId(id); setPhase('All phases'); setDiscipline('All disciplines'); }} />}

    <section className="report-level-one">
      <header><div><span className="eyebrow">Level 1 · {project.id === 'ALL' ? 'Company Portfolio' : 'Project Director'}</span><h2>{project.id === 'ALL' ? 'Overall Company Project Progress' : 'Overall Project Progress'}</h2><p>Schedule, cost, risks và milestones được tổng hợp từ cùng reporting cut-off; chọn bất kỳ chart nào để drill-down theo toàn công ty.</p></div><Button variant="primary" onClick={() => setActiveReport('progress')}>Open full dashboard <ChevronRight size={15} /></Button></header>
      <DirectorOverview project={project} spi={spi} cpi={cpi} />
    </section>

    <section className="report-drilldown-section">
      <header><span className="eyebrow">Level 2 · Project Controls lenses</span><h2>Schedule, Cost, Execution & Assurance</h2><p>Chọn một lens để drill-down đến Level 3 theo WBS / discipline / package / system.</p></header>
      <div className="report-drilldown-groups">
        {[{ label: 'Schedule', ids: ['gantt', 'milestone'] as ReportId[] }, { label: 'Cost', ids: ['evm', 'budget'] as ReportId[] }, { label: 'Execution', ids: ['burndown', 'flow', 'resource'] as ReportId[] }, { label: 'Assurance', ids: ['risk'] as ReportId[] }].map((group) => <section key={group.label}><header><strong>{group.label}</strong><Badge>{group.ids.length}</Badge></header><div>{group.ids.map((id) => <ReportCard key={id} definition={REPORTS.find((item) => item.id === id)!} onOpen={() => setActiveReport(id)} />)}</div></section>)}
      </div>
    </section>

    <div className="report-data-note"><Layers3 size={18} /><div><strong>{importState.kind === 'success' ? 'Excel Project Controls database connected' : 'Dummy PM database connected'}</strong><span>{activeProjects.length} projects · {fmtNumber(activeProjects.reduce((sum, item) => sum + item.flowSnapshots.length, 0))} workflow snapshots · all mandatory chart inputs populated</span></div><Badge tone="green">Interactive</Badge></div>

    <Panel title="Unified Project Controls Database" summary="7 normalized input sheets · shared WBS / reporting date / responsibility" className="project-controls-model">
      <div className="project-sheet-grid">{projectControlSheets.map((sheet, index) => <article key={sheet.id}><span>{String(index + 1).padStart(2, '0')}</span><div><strong>{sheet.name}</strong><p>{sheet.purpose}</p></div><Badge tone="green">Linked</Badge></article>)}</div>
      <div className="database-key-strip"><span>PROJECT_ID</span><ChevronRight size={13} /><span>WBS_ID</span><ChevronRight size={13} /><span>REPORTING_DATE</span><ChevronRight size={13} /><span>EPC_PHASE</span><ChevronRight size={13} /><span>DISCIPLINE</span><ChevronRight size={13} /><span>RESPONSIBLE</span></div>
    </Panel>
  </div>;
};

const ReportWorkspace = ({ reportId, project, scopes, sourceLabel, phase, discipline, onPhaseChange, onDisciplineChange, onReportChange, onProjectChange, onBack }: {
  reportId: ReportId;
  project: ReportProjectData;
  scopes: ReportProjectData[];
  sourceLabel: string;
  phase: string;
  discipline: string;
  onPhaseChange: (value: string) => void;
  onDisciplineChange: (value: string) => void;
  onReportChange: (id: ReportId) => void;
  onProjectChange: (id: string) => void;
  onBack: () => void;
}) => {
  const definition = REPORTS.find((item) => item.id === reportId)!;
  return <div className="module-page report-workspace">
    <div className="report-workspace__head">
      <Button onClick={onBack}><ArrowLeft size={15} />All reports</Button>
      <div><span className="eyebrow">Report {String(definition.number).padStart(2, '0')} · Live PM dashboard</span><h1>{definition.title}</h1><p>{definition.question}</p></div>
      <label className="report-project-select"><span>Reporting scope</span><select aria-label="Workspace report scope" value={project.id} onChange={(event) => onProjectChange(event.target.value)}>{scopes.map((item) => <option key={item.id} value={item.id}>{item.shortName}</option>)}</select></label>
    </div>

    <GlobalReportFilters phase={phase} discipline={discipline} onPhaseChange={onPhaseChange} onDisciplineChange={onDisciplineChange} />

    <nav className="report-tab-strip" aria-label="Report workspaces">{REPORTS.map(({ id, number, title, icon: Icon }) => <button type="button" key={id} className={id === reportId ? 'is-active' : ''} onClick={() => onReportChange(id)} aria-current={id === reportId ? 'page' : undefined}><Icon size={14} /><span>{number}. {title}</span></button>)}</nav>

    <section className="report-canvas">
      <div className="report-canvas__context"><div><Badge tone="blue">{project.id}</Badge><strong>{project.name}</strong><span>{project.client} · Reporting date {fmtDate(project.reportingDate)}</span></div><div><span>Source</span><strong>{sourceLabel}</strong></div></div>
      <ReportView reportId={reportId} project={project} />
    </section>

    <Panel title="Mandatory input data" summary={`${reportInputFields[reportId].length} required fields · Dummy records`} className="report-source-panel">
      <div className="required-field-list">{reportInputFields[reportId].map((field) => <span key={field}><CheckCircle2 size={13} />{field}</span>)}</div>
      <SourceTable reportId={reportId} project={project} />
    </Panel>
  </div>;
};

const ReportView = ({ reportId, project }: { reportId: ReportId; project: ReportProjectData }) => {
  const recordCounts: Record<ReportId, number> = { gantt: project.gantt.length, burndown: project.burndown.length, evm: project.evm.length, budget: project.budget.length, resource: project.resources.length, risk: project.risks.length, progress: project.database.deliverableWorkflow.length + project.database.costEvm.length, milestone: project.milestoneTrends.length, flow: project.flowSnapshots.length };
  if (!recordCounts[reportId]) return <div className="report-no-data"><Layers3 size={30} /><strong>No linked records in this filter context</strong><p>Change EPC phase or discipline. The view intentionally shows no data instead of mixing records outside the shared WBS context.</p></div>;
  switch (reportId) {
    case 'gantt': return <GanttReport project={project} />;
    case 'burndown': return <BurndownReport project={project} />;
    case 'evm': return <EvmReport project={project} />;
    case 'budget': return <BudgetReport project={project} />;
    case 'resource': return <ResourceReport project={project} />;
    case 'risk': return <RiskReport project={project} />;
    case 'progress': return <ProgressReport project={project} />;
    case 'milestone': return <MilestoneReport project={project} />;
    case 'flow': return <FlowReport project={project} />;
  }
};

const CompanyPortfolioOverview = ({ projects, onOpenProject }: { projects: ReportProjectData[]; onOpenProject: (id: string) => void }) => {
  const financeTotal = (field: keyof Omit<ReportProjectData['finance'], 'commercialStatus'>) => projects.reduce((sum, project) => sum + project.finance[field], 0);
  const executingProjects = projects.filter((project) => project.finance.commercialStatus === 'Executing');
  const controlTotal = (field: 'budget' | 'commitment' | 'actualCost' | 'forecastCost') => executingProjects.reduce((sum, project) => sum + project.budget.reduce((projectSum, row) => projectSum + row[field], 0), 0);
  const totalBac = controlTotal('budget');
  const totalEac = controlTotal('forecastCost');
  return <section className="company-portfolio-overview">
    <header><div><span className="eyebrow">Company-wide control room</span><h2>All Project Status & Financial Reconciliation</h2><p>Cùng dữ liệu Project Controls, bổ sung các số đối chiếu kế toán ở cấp project.</p></div><Badge tone="blue">{projects.length} projects</Badge></header>
    <div className="company-finance-kpis">
      <Metric label="Contracted portfolio" value={fmtMoney(financeTotal('contractValue'))} detail={`${projects.filter((project) => project.finance.commercialStatus === 'Executing').length} executing projects`} tone="blue" />
      <Metric label="Tender pipeline" value={fmtMoney(financeTotal('tenderValue'))} detail={`${projects.filter((project) => project.finance.commercialStatus === 'Bidding').length} active bids`} tone="teal" />
      <Metric label="Executing commitment" value={fmtMoney(controlTotal('commitment'))} detail={`${totalBac ? Math.round(controlTotal('commitment') / totalBac * 100) : 0}% of executing BAC`} tone="amber" />
      <Metric label="Executing Actual / EAC" value={`${fmtMoney(controlTotal('actualCost'))} / ${fmtMoney(totalEac)}`} detail={`${fmtMoney(totalBac - totalEac)} executing VAC`} tone={totalEac <= totalBac ? 'green' : 'red'} />
      <Metric label="Invoice / Cash" value={`${fmtMoney(financeTotal('invoiced'))} / ${fmtMoney(financeTotal('cashCollected'))}`} detail="billing and collection" tone="green" />
      <Metric label="AR / Unbilled" value={`${fmtMoney(financeTotal('accountsReceivable'))} / ${fmtMoney(financeTotal('unbilledRevenue'))}`} detail="accounting reconciliation" tone="red" />
    </div>
    <div className="table-wrap company-project-table"><table><thead><tr><th>Project</th><th>Status</th><th>Progress</th><th>SPI</th><th>CPI</th><th>BAC</th><th>Commitment</th><th>Actual</th><th>EAC / VAC</th><th>Invoice / AR</th><th>Critical risks</th><th /></tr></thead><tbody>{projects.map((project) => {
      const latest = project.evm.at(-1);
      const spi = latest?.pv ? latest.ev / latest.pv : 0;
      const cpi = latest?.ac ? latest.ev / latest.ac : 0;
      const bac = project.budget.reduce((sum, row) => sum + row.budget, 0);
      const commitment = project.budget.reduce((sum, row) => sum + row.commitment, 0);
      const actual = project.budget.reduce((sum, row) => sum + row.actualCost, 0);
      const eac = project.budget.reduce((sum, row) => sum + row.forecastCost, 0);
      const critical = project.risks.filter((risk) => risk.score >= 15).length;
      return <tr key={project.id}><td><strong>{project.shortName}</strong><small>{project.client}</small></td><td><Badge tone={project.finance.commercialStatus === 'Executing' ? 'green' : 'blue'}>{project.finance.commercialStatus}</Badge></td><td>{project.progress.overallProgress}%</td><td><Badge tone={healthTone(spi)}>{spi.toFixed(2)}</Badge></td><td><Badge tone={healthTone(cpi)}>{cpi.toFixed(2)}</Badge></td><td>{fmtMoney(bac)}</td><td>{fmtMoney(commitment)}</td><td>{fmtMoney(actual)}</td><td><strong>{fmtMoney(eac)}</strong><small>{fmtMoney(bac - eac)} VAC</small></td><td><strong>{fmtMoney(project.finance.invoiced)}</strong><small>{fmtMoney(project.finance.accountsReceivable)} AR</small></td><td><Badge tone={critical ? 'red' : 'green'}>{critical}</Badge></td><td><Button onClick={() => onOpenProject(project.id)}>Open</Button></td></tr>;
    })}</tbody></table></div>
  </section>;
};

const GlobalReportFilters = ({ phase, discipline, onPhaseChange, onDisciplineChange }: { phase: string; discipline: string; onPhaseChange: (value: string) => void; onDisciplineChange: (value: string) => void }) => <div className="report-global-filters">
  <div><Layers3 size={16} /><span><strong>Common EPC filter context</strong><small>Applies to all 7 linked sheets and every report view</small></span></div>
  <label><span>EPC phase</span><select aria-label="Global EPC phase filter" value={phase} onChange={(event) => onPhaseChange(event.target.value)}>{reportPhaseFilters.map((value) => <option key={value}>{value}</option>)}</select></label>
  <label><span>Discipline</span><select aria-label="Global discipline filter" value={discipline} onChange={(event) => onDisciplineChange(event.target.value)}>{reportDisciplineFilters.map((value) => <option key={value}>{value}</option>)}</select></label>
  <Badge tone={phase === 'All phases' && discipline === 'All disciplines' ? 'blue' : 'teal'}>{phase === 'All phases' && discipline === 'All disciplines' ? 'Project level' : 'Filtered view'}</Badge>
</div>;

const ReportCard = ({ definition: { id, number, title, question, icon: Icon, accent }, onOpen }: { definition: ReportDefinition; onOpen: () => void }) => <button type="button" className="pm-report-card" onClick={onOpen} aria-label={`Open ${title}`} style={{ '--report-accent': accent } as React.CSSProperties}>
  <span className="pm-report-card__number">{String(number).padStart(2, '0')}</span>
  <span className="pm-report-card__icon"><Icon size={20} /></span>
  <strong>{title}</strong><p>{question}</p>
  <span className="pm-report-card__inputs">{reportInputFields[id].slice(0, 3).map((input) => <small key={input}>{input}</small>)}{reportInputFields[id].length > 3 && <small>+{reportInputFields[id].length - 3}</small>}</span>
  <span className="pm-report-card__open">Open drill-down <ChevronRight size={14} /></span>
</button>;

const DirectorOverview = ({ project, spi, cpi }: { project: ReportProjectData; spi: number; cpi: number }) => {
  const topRisk = [...project.risks].sort((a, b) => b.score - a.score)[0];
  const exposure = project.risks.reduce((sum, risk) => sum + risk.potentialCostExposure, 0);
  return <div className="director-overview">
    <section><header><strong>Physical progress by EPC phase</strong><span>Actual / planned</span></header>{project.progress.phaseProgress.length ? project.progress.phaseProgress.map((row) => <div className="director-phase" key={row.phase}><span><strong>{row.phase}</strong><small>{Math.round(row.actual)}% / {Math.round(row.planned)}%</small></span><div><i style={{ width: `${Math.min(100, row.planned)}%` }} /><em style={{ width: `${Math.min(100, row.actual)}%` }} /></div></div>) : <div className="report-empty-inline">No linked progress records in this filter context.</div>}</section>
    <section className="director-health-grid"><article><Activity /><span>Schedule</span><strong>SPI {spi.toFixed(2)}</strong><small>{project.progress.overdueTasks} overdue actions</small></article><article><CircleDollarSign /><span>Cost</span><strong>CPI {cpi.toFixed(2)}</strong><small>{project.budget.length ? fmtMoney(project.budget.reduce((sum, row) => sum + row.forecastCost - row.budget, 0)) : '$0'} VAC exposure</small></article><article><ShieldAlert /><span>Risks</span><strong>{fmtMoney(exposure)}</strong><small>{topRisk ? `${topRisk.potentialDelayDays}d max delay · ${topRisk.riskId}` : 'No risk in context'}</small></article><article><CalendarDays /><span>Milestones</span><strong>{project.progress.milestonesOnTrack}/{project.progress.milestonesDue}</strong><small>forecast on track</small></article></section>
  </div>;
};

const Metric = ({ label, value, detail, tone = 'blue' }: { label: string; value: string; detail: string; tone?: string }) => <div className={`report-metric report-metric--${tone}`}><span>{label}</span><strong>{value}</strong><small>{detail}</small></div>;
const KpiRow = ({ children }: { children: React.ReactNode }) => <div className="report-kpi-row">{children}</div>;

const GanttReport = ({ project }: { project: ReportProjectData }) => {
  const phases = ['All phases', ...new Set(project.gantt.map((row) => row.phase))];
  const [phase, setPhase] = useState('All phases');
  const [selectedId, setSelectedId] = useState(project.gantt[0].activityId);
  const rows = phase === 'All phases' ? project.gantt : project.gantt.filter((row) => row.phase === phase);
  const selected = project.gantt.find((row) => row.activityId === selectedId) ?? project.gantt[0];
  const min = Math.min(...project.gantt.map((row) => new Date(`${row.baselineStart}T00:00:00Z`).getTime()));
  const max = Math.max(...project.gantt.map((row) => new Date(`${row.forecastFinish}T00:00:00Z`).getTime()));
  const total = max - min;
  const position = (date: string) => (new Date(`${date}T00:00:00Z`).getTime() - min) / total * 100;
  return <>
    <div className="report-toolbar"><label><span>Phase filter</span><select aria-label="Gantt phase filter" value={phase} onChange={(event) => setPhase(event.target.value)}>{phases.map((item) => <option key={item}>{item}</option>)}</select></label><div className="gantt-legend"><span><i className="is-baseline" />Baseline</span><span><i className="is-forecast" />Forecast</span><span><i className="is-progress" />Actual progress</span></div></div>
    <div className="gantt-scroll"><div className="gantt-chart" role="img" aria-label="Interactive project Gantt chart">
      <div className="gantt-axis"><span>Activity / WBS</span><div><b>{fmtDate(project.gantt[0].baselineStart)}</b><b>Reporting date · {fmtDate(project.reportingDate)}</b><b>{fmtDate(project.gantt.at(-1)!.forecastFinish)}</b></div><strong>%</strong></div>
      {rows.map((row) => <button type="button" className={`gantt-row ${row.activityId === selected.activityId ? 'is-selected' : ''}`} key={row.activityId} onClick={() => setSelectedId(row.activityId)}>
        <span className="gantt-row__name"><small>{row.wbs} · {row.activityId}</small><strong>{row.activityName}</strong></span>
        <span className="gantt-track">
          <i className="gantt-bar gantt-bar--baseline" style={{ left: `${position(row.baselineStart)}%`, width: `${Math.max(1, position(row.baselineFinish) - position(row.baselineStart))}%` }} />
          <i className="gantt-bar gantt-bar--forecast" style={{ left: `${position(row.forecastStart)}%`, width: `${Math.max(1, position(row.forecastFinish) - position(row.forecastStart))}%` }}><em style={{ width: `${row.progress}%` }} /></i>
        </span><strong className="gantt-row__progress">{row.progress}%</strong>
      </button>)}
    </div></div>
    <div className="report-selection"><Activity size={18} /><div><small>Selected activity</small><strong>{selected.activityId} · {selected.activityName}</strong><span>{fmtDate(selected.baselineStart)} → {fmtDate(selected.forecastFinish)} · {selected.duration} days · predecessor {selected.predecessor || 'None'}</span></div><Badge tone={selected.progress === 100 ? 'green' : selected.progress > 0 ? 'blue' : 'neutral'}>{selected.progress}% complete</Badge></div>
  </>;
};

const BurndownReport = ({ project }: { project: ReportProjectData }) => {
  const data = project.burndown.map((point, index) => ({ ...point, label: fmtDate(point.reportingDate), idealRemaining: Math.round(point.totalScope * (1 - index / (project.burndown.length + 2))) }));
  const latest = data.at(-1)!;
  return <><KpiRow><Metric label="Total scope" value={fmtNumber(latest.totalScope)} detail="controlled deliverables" /><Metric label="Completed" value={fmtNumber(latest.completedScope)} detail={`${Math.round(latest.completedScope / latest.totalScope * 100)}% burn achieved`} tone="green" /><Metric label="Remaining" value={fmtNumber(latest.remainingScope)} detail="items to close" tone="amber" /><Metric label="Burn velocity" value={`${fmtNumber(data.at(-2)!.remainingScope - latest.remainingScope)}`} detail="items this period" tone="teal" /></KpiRow><ChartFrame title="Scope completion burndown" subtitle="Hover any reporting cut-off to compare actual burn with the ideal glide path."><ResponsiveContainer width="100%" height="100%"><LineChart data={data} margin={{ top: 12, right: 18, bottom: 8, left: 4 }}><CartesianGrid stroke="#e3eaee" vertical={false} /><XAxis dataKey="label" tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 10 }} /><Tooltip contentStyle={tooltipStyle} /><Legend /><Line type="monotone" dataKey="totalScope" name="Total scope" stroke="#9aadb6" strokeDasharray="4 4" dot={false} /><Line type="monotone" dataKey="idealRemaining" name="Ideal remaining" stroke="#ed9b40" strokeDasharray="5 3" dot={false} /><Line type="monotone" dataKey="remainingScope" name="Remaining scope" stroke="#df5b51" strokeWidth={3} activeDot={{ r: 6 }} /><Line type="monotone" dataKey="completedScope" name="Completed scope" stroke="#008f95" strokeWidth={2} /></LineChart></ResponsiveContainer></ChartFrame></>;
};

const EvmReport = ({ project }: { project: ReportProjectData }) => {
  const data = project.evm.map((point) => ({ ...point, label: fmtDate(point.reportingDate), BAC: point.bac / 1e6, PV: point.pv / 1e6, EV: point.ev / 1e6, AC: point.ac / 1e6 }));
  const latest = project.evm.at(-1)!;
  const spi = latest.ev / latest.pv;
  const cpi = latest.ev / latest.ac;
  const eac = latest.bac / cpi;
  return <><KpiRow><Metric label="BAC" value={fmtMoney(latest.bac)} detail="Budget at Completion" /><Metric label="SPI" value={spi.toFixed(2)} detail={spi >= 1 ? 'Ahead of schedule' : `${((1 - spi) * 100).toFixed(1)}% behind`} tone={healthTone(spi)} /><Metric label="CPI" value={cpi.toFixed(2)} detail={cpi >= 1 ? 'Cost efficient' : `${((1 - cpi) * 100).toFixed(1)}% adverse`} tone={healthTone(cpi)} /><Metric label="EAC" value={fmtMoney(eac)} detail={`${fmtMoney(eac - latest.bac)} variance at completion`} tone={eac <= latest.bac ? 'green' : 'red'} /></KpiRow><ChartFrame title="Earned Value Management" subtitle="USD million · PV versus EV identifies schedule variance; EV versus AC identifies cost variance."><ResponsiveContainer width="100%" height="100%"><LineChart data={data} margin={{ top: 12, right: 20, bottom: 8, left: 8 }}><CartesianGrid stroke="#e3eaee" vertical={false} /><XAxis dataKey="label" tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 10 }} unit="m" /><Tooltip contentStyle={tooltipStyle} formatter={(value) => [`$${Number(value).toFixed(1)}m`]} /><Legend /><ReferenceLine y={latest.bac / 1e6} stroke="#9aadb6" strokeDasharray="4 4" label={{ value: 'BAC', fontSize: 10 }} /><Line dataKey="PV" stroke="#2f78b7" strokeWidth={2} /><Line dataKey="EV" stroke="#008f95" strokeWidth={3} /><Line dataKey="AC" stroke="#df5b51" strokeWidth={2} /></LineChart></ResponsiveContainer></ChartFrame></>;
};

const BudgetReport = ({ project }: { project: ReportProjectData }) => {
  const [phase, setPhase] = useState('All phases');
  const source = phase === 'All phases' ? project.budget : project.budget.filter((row) => row.phase === phase);
  const data = source.map((row) => ({ ...row, Budget: row.budget / 1e6, Commitment: row.commitment / 1e6, Actual: row.actualCost / 1e6, Forecast: row.forecastCost / 1e6 }));
  const total = (field: keyof Pick<(typeof project.budget)[number], 'budget' | 'commitment' | 'actualCost' | 'forecastCost'>) => source.reduce((sum, row) => sum + row[field], 0);
  return <><div className="report-toolbar"><label><span>EPC phase / package</span><select aria-label="Budget phase filter" value={phase} onChange={(event) => setPhase(event.target.value)}><option>All phases</option>{project.budget.map((row) => <option key={row.phase}>{row.phase}</option>)}</select></label></div><KpiRow><Metric label="Budget" value={fmtMoney(total('budget'))} detail="approved control budget" /><Metric label="Commitment" value={fmtMoney(total('commitment'))} detail={`${Math.round(total('commitment') / total('budget') * 100)}% committed`} tone="teal" /><Metric label="Actual cost" value={fmtMoney(total('actualCost'))} detail="posted actuals" tone="blue" /><Metric label="Forecast" value={fmtMoney(total('forecastCost'))} detail={`${fmtMoney(total('forecastCost') - total('budget'))} variance`} tone={total('forecastCost') <= total('budget') ? 'green' : 'red'} /></KpiRow><ChartFrame title="Budget, commitment, actual & forecast" subtitle="USD million by EPC phase"><ResponsiveContainer width="100%" height="100%"><BarChart data={data} margin={{ top: 12, right: 15, bottom: 30, left: 5 }}><CartesianGrid stroke="#e3eaee" vertical={false} /><XAxis dataKey="phase" interval={0} angle={-18} textAnchor="end" tick={{ fontSize: 9 }} /><YAxis tick={{ fontSize: 10 }} unit="m" /><Tooltip contentStyle={tooltipStyle} formatter={(value) => [`$${Number(value).toFixed(1)}m`]} /><Legend /><Bar dataKey="Budget" fill="#2f78b7" /><Bar dataKey="Commitment" fill="#7557a5" /><Bar dataKey="Actual" fill="#008f95" /><Bar dataKey="Forecast" fill="#ed9b40" /></BarChart></ResponsiveContainer></ChartFrame></>;
};

const ResourceReport = ({ project }: { project: ReportProjectData }) => {
  const [filter, setFilter] = useState('All resources');
  const rows = filter === 'Overloaded only' ? project.resources.filter((row) => row.plannedMh > row.capacityMh || row.actualMh > row.capacityMh) : project.resources;
  const data = rows.map((row) => ({ ...row, resourceShort: row.resource.replace(' Engineering', '').replace(' Management', ''), Capacity: row.capacityMh, Planned: row.plannedMh, Actual: row.actualMh }));
  const overloaded = project.resources.filter((row) => row.actualMh > row.capacityMh).length;
  const totalActual = project.resources.reduce((sum, row) => sum + row.actualMh, 0);
  const totalCapacity = project.resources.reduce((sum, row) => sum + row.capacityMh, 0);
  return <><div className="report-toolbar"><label><span>Utilization filter</span><select aria-label="Resource utilization filter" value={filter} onChange={(event) => setFilter(event.target.value)}><option>All resources</option><option>Overloaded only</option></select></label></div><KpiRow><Metric label="Total capacity" value={`${fmtNumber(totalCapacity)} MH`} detail="reporting period" /><Metric label="Actual utilization" value={`${Math.round(totalActual / totalCapacity * 100)}%`} detail={`${fmtNumber(totalActual)} actual MH`} tone={totalActual > totalCapacity ? 'red' : 'green'} /><Metric label="Overloaded teams" value={String(overloaded)} detail={`of ${project.resources.length} teams`} tone={overloaded ? 'red' : 'green'} /><Metric label="Largest overload" value={`${Math.max(...project.resources.map((row) => Math.round(row.actualMh / row.capacityMh * 100)))}%`} detail="actual / capacity" tone="amber" /></KpiRow><ChartFrame title="Capacity versus planned & actual manpower" subtitle="MH by resource group · values above capacity indicate overload"><ResponsiveContainer width="100%" height="100%"><BarChart data={data} layout="vertical" margin={{ top: 8, right: 22, bottom: 8, left: 20 }}><CartesianGrid stroke="#e3eaee" horizontal={false} /><XAxis type="number" tick={{ fontSize: 10 }} /><YAxis type="category" dataKey="resourceShort" width={118} tick={{ fontSize: 9 }} /><Tooltip contentStyle={tooltipStyle} formatter={(value) => [`${fmtNumber(Number(value))} MH`]} /><Legend /><Bar dataKey="Capacity" fill="#a6b7bf" /><Bar dataKey="Planned" fill="#2f78b7" /><Bar dataKey="Actual" fill="#008f95" /></BarChart></ResponsiveContainer></ChartFrame></>;
};

const RiskReport = ({ project }: { project: ReportProjectData }) => {
  const [cell, setCell] = useState<{ probability: number; impact: number } | null>(null);
  const filtered = cell ? project.risks.filter((risk) => risk.probability === cell.probability && risk.impact === cell.impact) : [...project.risks].sort((a, b) => b.score - a.score);
  const probabilities = [5, 4, 3, 2, 1];
  const impacts = [1, 2, 3, 4, 5];
  const riskClass = (score: number) => score >= 15 ? 'critical' : score >= 8 ? 'high' : score >= 4 ? 'medium' : 'low';
  return <div className="risk-report-layout"><section><div className="risk-axis-title">Probability × Impact</div><div className="risk-heatmap"><span className="risk-y-label">Probability</span><div className="risk-grid">{probabilities.flatMap((probability) => impacts.map((impact) => { const risks = project.risks.filter((risk) => risk.probability === probability && risk.impact === impact); const score = probability * impact; return <button type="button" key={`${probability}-${impact}`} className={`risk-cell risk-cell--${riskClass(score)} ${cell?.probability === probability && cell.impact === impact ? 'is-active' : ''}`} onClick={() => setCell(cell?.probability === probability && cell.impact === impact ? null : { probability, impact })} aria-label={`Probability ${probability}, impact ${impact}, ${risks.length} risks`}><small>{score}</small>{risks.length > 0 && <strong>{risks.length}</strong>}</button>; }))}</div><span className="risk-x-label">Impact →</span></div><div className="risk-scale"><span>Low</span><span>Medium</span><span>High</span><span>Critical</span></div></section><section className="risk-register"><header><div><span className="eyebrow">Risk drill-down</span><h3>{cell ? `P${cell.probability} × I${cell.impact}` : 'Top project risks'}</h3></div><Badge tone="red">{filtered.length} risks</Badge></header><div>{filtered.length ? filtered.map((risk) => <article key={risk.riskId}><span className={`risk-score risk-score--${riskClass(risk.score)}`}>{risk.score}</span><div><strong>{risk.riskId} · {risk.title}</strong><small>{risk.owner} · {fmtMoney(risk.potentialCostExposure)} exposure · {risk.potentialDelayDays}d potential delay</small><p>{risk.mitigation}</p></div></article>) : <div className="risk-empty">No risks in this cell.</div>}</div></section></div>;
};

const ProgressReport = ({ project }: { project: ReportProjectData }) => {
  const latest = project.evm.at(-1);
  const spi = latest?.pv ? latest.ev / latest.pv : 0;
  const cpi = latest?.ac ? latest.ev / latest.ac : 0;
  return <><div className="progress-hero"><div className="progress-dial" style={{ '--progress': `${project.progress.overallProgress * 3.6}deg` } as React.CSSProperties}><span><strong>{project.progress.overallProgress}%</strong><small>overall</small></span></div><div><span className="eyebrow">Project Director snapshot</span><h2>{project.name}</h2><p>Integrated health view at {fmtDate(project.reportingDate)} across schedule, cost, execution and exposure.</p></div><Badge tone={spi >= .95 && cpi >= .95 ? 'green' : 'amber'}>{spi >= .95 && cpi >= .95 ? 'Controlled' : 'Attention required'}</Badge></div><KpiRow><Metric label="Schedule" value={`SPI ${spi.toFixed(2)}`} detail={`${project.progress.scheduleProgress}% earned / plan`} tone={healthTone(spi)} /><Metric label="Cost" value={`CPI ${cpi.toFixed(2)}`} detail={`${fmtMoney(latest?.ac ?? 0)} actual`} tone={healthTone(cpi)} /><Metric label="Tasks" value={String(project.progress.openTasks)} detail={`${project.progress.overdueTasks} overdue`} tone={project.progress.overdueTasks > 10 ? 'red' : 'amber'} /><Metric label="Risks" value={String(project.progress.openRisks)} detail={`${project.progress.criticalRisks} critical`} tone={project.progress.criticalRisks ? 'red' : 'green'} /><Metric label="Milestones" value={`${project.progress.milestonesOnTrack}/${project.progress.milestonesDue}`} detail="forecast on track" tone={project.progress.milestonesOnTrack === project.progress.milestonesDue ? 'green' : 'amber'} /></KpiRow><div className="progress-dashboard-grid"><section><header><h3>Progress by EPC phase</h3><span>Actual vs planned</span></header>{project.progress.phaseProgress.map((row) => <div className="phase-progress" key={row.phase}><span><strong>{row.phase}</strong><small>{Math.round(row.actual)}% / {Math.round(row.planned)}%</small></span><div><i style={{ width: `${row.planned}%` }} /><em style={{ width: `${row.actual}%` }} /></div></div>)}</section><section><header><h3>Management attention</h3><span>Priority interventions</span></header><div className="attention-list"><article><AlertTriangle /><div><strong>{project.progress.overdueTasks} overdue actions</strong><span>Close constraints affecting near-term critical path.</span></div></article><article><ShieldAlert /><div><strong>{project.progress.criticalRisks} critical risks</strong><span>Owner and mitigation tracking required this week.</span></div></article><article><ListChecks /><div><strong>{project.progress.milestonesDue - project.progress.milestonesOnTrack} milestone exceptions</strong><span>Validate recovery dates in next schedule update.</span></div></article></div></section></div></>;
};

const MilestoneReport = ({ project }: { project: ReportProjectData }) => {
  const milestones = [...new Set(project.milestoneTrends.map((row) => row.milestone))];
  const [selected, setSelected] = useState('All milestones');
  const shown = selected === 'All milestones' ? milestones : [selected];
  const data = [...new Set(project.milestoneTrends.map((row) => row.reportingDate))].map((reportingDate) => {
    const record: Record<string, string | number> = { reportingDate, label: fmtDate(reportingDate) };
    shown.forEach((milestone) => { const row = project.milestoneTrends.find((item) => item.reportingDate === reportingDate && item.milestone === milestone)!; record[milestone] = daysBetween(row.baselineDate, row.forecastDate); });
    return record;
  });
  const latestTrends = project.milestoneTrends.filter((row) => row.reportingDate === project.milestoneTrends.at(-1)!.reportingDate);
  const worst = [...latestTrends].sort((a, b) => daysBetween(b.baselineDate, b.forecastDate) - daysBetween(a.baselineDate, a.forecastDate))[0];
  const colors = ['#2f78b7', '#008f95', '#df5b51', '#ed9b40', '#7557a5', '#173f5f'];
  return <><div className="report-toolbar"><label><span>Milestone</span><select aria-label="Milestone trend filter" value={selected} onChange={(event) => setSelected(event.target.value)}><option>All milestones</option>{milestones.map((item) => <option key={item}>{item}</option>)}</select></label></div><KpiRow><Metric label="Tracked milestones" value={String(milestones.length)} detail="historic forecast series" /><Metric label="Slipped milestones" value={String(latestTrends.filter((row) => daysBetween(row.baselineDate, row.forecastDate) > 0).length)} detail="against baseline" tone="red" /><Metric label="Worst movement" value={`${daysBetween(worst.baselineDate, worst.forecastDate)} days`} detail={worst.milestone} tone="amber" /><Metric label="On / ahead" value={String(latestTrends.filter((row) => daysBetween(row.baselineDate, row.forecastDate) <= 0).length)} detail="forecast dates" tone="green" /></KpiRow><ChartFrame title="Milestone forecast movement by reporting period" subtitle="Y-axis = variance days versus baseline. Upward trend indicates progressive schedule slippage."><ResponsiveContainer width="100%" height="100%"><LineChart data={data} margin={{ top: 12, right: 22, bottom: 8, left: 5 }}><CartesianGrid stroke="#e3eaee" vertical={false} /><XAxis dataKey="label" tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 10 }} unit="d" /><Tooltip contentStyle={tooltipStyle} formatter={(value) => [`${value} days`]} /><Legend /> <ReferenceLine y={0} stroke="#58717e" />{shown.map((milestone, index) => <Line key={milestone} type="monotone" dataKey={milestone} stroke={colors[milestones.indexOf(milestone) % colors.length]} strokeWidth={selected === 'All milestones' ? 2 : 3} dot={{ r: 3 }} />)}</LineChart></ResponsiveContainer></ChartFrame></>;
};

const FlowReport = ({ project }: { project: ReportProjectData }) => {
  const statuses: FlowStatus[] = ['Backlog', 'Engineering Review', 'Vendor', 'Construction', 'QA/QC', 'Completed'];
  const dates = [...new Set(project.flowSnapshots.map((row) => row.reportingDate))];
  const data = dates.map((reportingDate) => Object.fromEntries([['reportingDate', reportingDate], ['label', fmtDate(reportingDate)], ...statuses.map((status) => [status, project.flowSnapshots.filter((row) => row.reportingDate === reportingDate && row.status === status).length])])) as Array<Record<string, string | number>>;
  const latest = data.at(-1)!;
  const inProgress = statuses.slice(1, -1);
  const bottleneck = [...inProgress].sort((a, b) => Number(latest[b]) - Number(latest[a]))[0];
  const colors = ['#aab8be', '#2f78b7', '#7557a5', '#ed9b40', '#df5b51', '#008f95'];
  return <><KpiRow><Metric label="Controlled items" value={String(project.flowSnapshots.length / dates.length)} detail="unique work items" /><Metric label="Completed" value={String(latest.Completed)} detail={`${Math.round(Number(latest.Completed) / (project.flowSnapshots.length / dates.length) * 100)}% of flow`} tone="green" /><Metric label="Current bottleneck" value={bottleneck} detail={`${latest[bottleneck]} items waiting`} tone="red" /><Metric label="WIP" value={String(inProgress.reduce((sum, status) => sum + Number(latest[status]), 0))} detail="active pipeline items" tone="amber" /></KpiRow><ChartFrame title="Cumulative workflow by status" subtitle="Stack width shows total scope; band growth identifies accumulating bottlenecks."><ResponsiveContainer width="100%" height="100%"><AreaChart data={data} margin={{ top: 12, right: 20, bottom: 8, left: 4 }}><CartesianGrid stroke="#e3eaee" vertical={false} /><XAxis dataKey="label" tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 10 }} /><Tooltip contentStyle={tooltipStyle} /><Legend />{statuses.map((status, index) => <Area key={status} type="monotone" dataKey={status} stackId="flow" stroke={colors[index]} fill={colors[index]} fillOpacity={.82} />)}</AreaChart></ResponsiveContainer></ChartFrame></>;
};

const ChartFrame = ({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) => <section className="report-chart-frame"><header><h3>{title}</h3><p>{subtitle}</p></header><div>{children}</div></section>;

const SourceTable = ({ reportId, project }: { reportId: ReportId; project: ReportProjectData }) => {
  const { columns, rows } = useMemo(() => sourceRows(reportId, project), [reportId, project]);
  const render = (value: string | number | null, column: string) => {
    if (value === null || value === '') return '—';
    if (typeof value === 'number' && /BAC|PV|EV|AC$|Budget|Commitment|Cost/.test(column)) return fmtMoney(value);
    if (typeof value === 'number') return fmtNumber(value);
    return value;
  };
  return <div className="table-wrap report-source-table"><table><thead><tr>{columns.map((column) => <th key={column}>{column}</th>)}</tr></thead><tbody>{rows.slice(0, 16).map((row, rowIndex) => <tr key={rowIndex}>{row.map((value, columnIndex) => <td key={`${rowIndex}-${columnIndex}`}>{render(value, columns[columnIndex])}</td>)}</tr>)}</tbody></table>{rows.length > 16 && <div className="report-table-foot">Showing 16 of {fmtNumber(rows.length)} dummy records</div>}</div>;
};

const sourceRows = (reportId: ReportId, project: ReportProjectData): { columns: string[]; rows: Array<Array<string | number | null>> } => {
  switch (reportId) {
    case 'gantt': return { columns: ['Project ID', 'WBS', 'EPC Phase', 'Discipline', 'Area / System', 'Responsible', 'Activity ID', 'Activity', 'Baseline Start', 'Baseline Finish', 'Forecast Start', 'Forecast Finish', 'Actual Start', 'Actual Finish', 'Duration', 'Predecessor', '% Progress', 'Reporting Date'], rows: project.gantt.map((row) => [row.projectId, row.wbs, row.phase, row.discipline, row.areaSystem, row.responsible, row.activityId, row.activityName, row.baselineStart, row.baselineFinish, row.forecastStart, row.forecastFinish, row.actualStart, row.actualFinish, row.duration, row.predecessor, row.progress, row.reportingDate]) };
    case 'burndown': return { columns: ['Reporting Date', 'Total Scope', 'Completed Scope', 'Remaining Scope'], rows: project.burndown.map((row) => [row.reportingDate, row.totalScope, row.completedScope, row.remainingScope]) };
    case 'evm': return { columns: ['Reporting Date', 'WBS ID', 'Control Account', 'EPC Phase', 'Discipline', 'BAC', 'PV', 'EV', 'AC', 'Commitment', 'ETC', 'EAC', 'VAC'], rows: project.database.costEvm.map((row) => [row.reportingDate, row.wbsId, row.controlAccount, row.epcPhase, row.discipline, row.budgetBac, row.plannedValuePv, row.earnedValueEv, row.actualCostAc, row.committedCost, row.etc, row.eac, row.varianceAtCompletion]) };
    case 'budget': return { columns: ['Reporting Date', 'WBS ID', 'EPC Phase / Package', 'Discipline', 'Budget', 'Commitment', 'Actual Cost', 'ETC', 'Forecast Cost'], rows: project.database.costEvm.filter((row) => row.reportingDate === project.reportingDate).map((row) => [row.reportingDate, row.wbsId, row.controlAccount, row.discipline, row.budgetBac, row.committedCost, row.actualCostAc, row.etc, row.eac]) };
    case 'resource': return { columns: ['Reporting Period', 'WBS ID', 'EPC Phase', 'Discipline', 'Resource', 'Location', 'Capacity MH', 'Planned MH', 'Actual MH', 'Forecast MH', 'Utilization'], rows: project.resources.map((row) => [row.reportingPeriod, row.wbsId, row.phase, row.discipline, row.resource, row.location, row.capacityMh, row.plannedMh, row.actualMh, row.forecastMh, `${Math.round(row.actualMh / row.capacityMh * 100)}%`]) };
    case 'risk': return { columns: ['Risk ID', 'WBS ID', 'EPC Phase', 'Discipline', 'Risk', 'Probability', 'Impact', 'Score', 'Owner', 'Mitigation', 'Cost Exposure', 'Delay Days'], rows: project.risks.map((row) => [row.riskId, row.wbsId, row.phase, row.discipline, row.title, row.probability, row.impact, row.score, row.owner, row.mitigation, row.potentialCostExposure, row.potentialDelayDays]) };
    case 'progress': return { columns: ['Metric', 'Schedule', 'Cost', 'Progress', 'Tasks', 'Risks', 'Milestones'], rows: [['Current reporting period', `${project.progress.scheduleProgress}%`, `${project.progress.costProgress}%`, `${project.progress.overallProgress}%`, project.progress.openTasks, project.progress.openRisks, `${project.progress.milestonesOnTrack}/${project.progress.milestonesDue}`], ...project.progress.phaseProgress.map((row) => [row.phase, `${Math.round(row.actual)}% actual`, '—', `${Math.round(row.planned)}% planned`, '—', '—', '—'])] };
    case 'milestone': return { columns: ['Reporting Date', 'Milestone ID', 'Milestone', 'WBS ID', 'EPC Phase', 'Discipline', 'Baseline Date', 'Previous Forecast', 'Current Forecast', 'Responsible', 'Critical', 'Status', 'Variance Days'], rows: project.milestoneTrends.map((row) => [row.reportingDate, row.milestoneId, row.milestone, row.wbsId, row.phase, row.discipline, row.baselineDate, row.previousForecastDate, row.forecastDate, row.responsible, row.critical ? 'Y' : 'N', row.status, daysBetween(row.baselineDate, row.forecastDate)]) };
    case 'flow': return { columns: ['Item ID', 'WBS ID', 'EPC Phase', 'Discipline', 'Item Type', 'Responsible', 'Reporting Date', 'Status'], rows: project.flowSnapshots.map((row) => [row.itemId, row.wbsId, row.phase, row.discipline, row.itemType, row.responsible, row.reportingDate, row.status]) };
  }
};
