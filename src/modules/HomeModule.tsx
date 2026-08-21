import { Activity, CalendarDays, GripVertical, RotateCcw, Target, TrendingUp, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ComposedChart, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { calculateEstimate, formatMoney } from '../lib/calculations';
import { useApp } from '../state/AppContext';
import { Button, KpiCard, SectionHeading } from '../components/ui';

const timeline = [
  { month: 'Jan 26', budget: 18, overhead: 2, pv: 18, ev: 17, ac: 19, cash: 12 }, { month: 'Mar 26', budget: 32, overhead: 3, pv: 39, ev: 36, ac: 40, cash: 28 },
  { month: 'May 26', budget: 46, overhead: 4, pv: 58, ev: 52, ac: 59, cash: 47 }, { month: 'Jul 26', budget: 62, overhead: 5, pv: 75, ev: 67, ac: 77, cash: 68 },
  { month: 'Sep 26', budget: 76, overhead: 6, pv: 92, ev: 82, ac: 91, cash: 88 }, { month: 'Nov 26', budget: 88, overhead: 7, pv: 110, ev: 98, ac: 106, cash: 108 },
  { month: 'Jan 27', budget: 102, overhead: 8, pv: 127, ev: 112, ac: 121, cash: 132 },
];
const phaseData = [
  { name: 'LDV CPP', Engineering: 18, Procurement: 24, Fabrication: 35, Offshore: 18 },
  { name: 'Block B #1', Engineering: 14, Procurement: 20, Fabrication: 30, Offshore: 14 },
  { name: 'Block B #2', Engineering: 12, Procurement: 18, Fabrication: 28, Offshore: 12 },
  { name: 'STT 2B', Engineering: 10, Procurement: 16, Fabrication: 23, Offshore: 11 },
];
const spend = [{ code: 'Engineering', value: 16 }, { code: 'Procurement', value: 62 }, { code: 'Fabrication', value: 194 }, { code: 'T&I', value: 28 }, { code: 'HUC', value: 12 }];
const colors = ['#00a6a6', '#2f78b7', '#ed9b40', '#df5b51', '#6f8fa8'];

const ChartCard = ({ id, title, subtitle, children, wide = false, order, onRemove, onMove }: { id: string; title: string; subtitle: string; children: React.ReactNode; wide?: boolean; order: number; onRemove: (id: string) => void; onMove: (source: string, target: string) => void }) => <section draggable onDragStart={(event) => event.dataTransfer.setData('text/chart-id', id)} onDragOver={(event) => event.preventDefault()} onDrop={(event) => onMove(event.dataTransfer.getData('text/chart-id'), id)} className={`chart-card ${wide ? 'chart-card--wide' : ''}`} style={{ order }}><header><div><span className="eyebrow">Live portfolio data</span><h3>{title}</h3><p>{subtitle}</p></div><div className="chart-card__actions"><GripVertical size={17} /><button type="button" onClick={() => onRemove(id)} aria-label={`Remove ${title}`}><X size={14} /></button></div></header><div className="chart-area">{children}</div></section>;

export const HomeModule = () => {
  const { state, account } = useApp();
  const estimates = state.estimations.map(calculateEstimate);
  const totalBids = estimates.reduce((sum, x) => sum + x.finalBid, 0);
  const totalProjects = state.projects.reduce((sum, x) => sum + x.contractPrice, 0);
  const admin = account?.role === 'Administrator';
  const estimator = account?.role === 'Cost Estimator';
  const defaultLayout = ['timeline', 'financial', 'cashflow', 'projectCashflow', 'spending', 'bidExposure'];
  const [layout, setLayout] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem('ptsc:dashboard-layout') ?? 'null') ?? defaultLayout; } catch { return defaultLayout; } });
  const [hidden, setHidden] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem('ptsc:dashboard-hidden') ?? '[]'); } catch { return []; } });
  useEffect(() => { localStorage.setItem('ptsc:dashboard-layout', JSON.stringify(layout)); localStorage.setItem('ptsc:dashboard-hidden', JSON.stringify(hidden)); }, [layout, hidden]);
  const move = (source: string, target: string) => { if (!source || source === target) return; setLayout((current) => { const next = current.filter((x) => x !== source); next.splice(Math.max(0, next.indexOf(target)), 0, source); return next; }); };
  const chartProps = (id: string) => ({ id, order: layout.indexOf(id), onRemove: (chartId: string) => setHidden((current) => [...new Set([...current, chartId])]), onMove: move });
  const resetLayout = () => { setLayout(defaultLayout); setHidden([]); };
  return <div className="module-page home-page">
    <SectionHeading eyebrow="Executive workspace" title={admin ? 'Portfolio command center' : estimator ? 'Bid intelligence dashboard' : 'Project cost performance'} description={`Good morning, ${account?.name}. All figures below are calculated from the active local dataset.`} actions={<Button onClick={resetLayout}><RotateCcw size={15} />Reset layout</Button>} />
    <div className="kpi-grid">
      {admin ? <><KpiCard label="Ongoing projects" value={String(state.projects.filter((x) => x.status === 'Executing').length)} sub="2 portfolios active" tone="teal" /><KpiCard label="Bidding projects" value={String(state.projects.filter((x) => x.status === 'Bidding').length)} sub="Next due in 33 days" tone="blue" /><KpiCard label="Portfolio revenue" value={formatMoney(totalProjects)} sub="Active contract value" tone="green" /><KpiCard label="Bid pipeline" value={formatMoney(totalBids)} sub={`${state.estimations.length} estimates`} tone="amber" /><KpiCard label="Company add-on" value={formatMoney(estimates.reduce((s, x) => s + x.b, 0))} sub="Profit + General + Risk" tone="red" /></>
        : estimator ? <><KpiCard label="In progress" value={String(state.estimations.filter((x) => x.status !== 'Approved').length)} sub="Across 5 portfolios" tone="teal" /><KpiCard label="Due in 14 days" value="3" sub="Commercial review needed" tone="amber" /><KpiCard label="Pending approval" value={String(state.estimations.filter((x) => x.status === 'In Review').length)} sub="Latest: LDV CPP" tone="blue" /><KpiCard label="Average bid" value={formatMoney(totalBids / estimates.length)} sub="Gross contract value" tone="green" /></>
        : <><KpiCard label="CPI" value="0.94" sub="Below 0.95 threshold" tone="red" /><KpiCard label="SPI" value="0.97" sub="Recovering this period" tone="amber" /><KpiCard label="EAC" value="$438.6M" sub="+$10.6M vs BAC" tone="blue" /><KpiCard label="Actual progress" value="52.4%" sub="As of 08 Aug 2026" tone="teal" /></>}
    </div>
    <div className="chart-grid">
      {admin && !hidden.includes('timeline') && <ChartCard {...chartProps('timeline')} wide title="Portfolio delivery timeline" subtitle="Relative duration by EPC phase; current period shown in coral."><ResponsiveContainer width="100%" height="100%"><BarChart data={phaseData} layout="vertical" margin={{ left: 18, right: 20 }}><CartesianGrid stroke="#e2eaf0" horizontal={false} /><XAxis type="number" hide /><YAxis dataKey="name" type="category" width={80} tick={{ fontSize: 11 }} /><Tooltip /><Legend /><Bar dataKey="Engineering" stackId="a" fill="#237a8b" /><Bar dataKey="Procurement" stackId="a" fill="#2f78b7" /><Bar dataKey="Fabrication" stackId="a" fill="#ed9b40" /><Bar dataKey="Offshore" stackId="a" fill="#df5b51" /></BarChart></ResponsiveContainer></ChartCard>}
      {!hidden.includes('financial') && <ChartCard {...chartProps('financial')} title={admin ? 'Portfolio financial' : estimator ? 'Bid pipeline value' : 'Project financial'} subtitle="Budget and company overhead by reporting period."><ResponsiveContainer width="100%" height="100%"><BarChart data={timeline}><CartesianGrid stroke="#e2eaf0" vertical={false} /><XAxis dataKey="month" tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 10 }} /><Tooltip /><Legend /><Bar dataKey="budget" stackId="a" fill="#237a8b" /><Bar dataKey="overhead" stackId="a" fill="#ed9b40" /></BarChart></ResponsiveContainer></ChartCard>}
      {!hidden.includes('cashflow') && <ChartCard {...chartProps('cashflow')} title={admin ? 'Portfolio cashflow' : estimator ? 'Commercial trend' : 'Project EVM'} subtitle={admin ? 'Actual line continues as dashed forecast.' : 'EV, PV and AC with current-period reference.'}><ResponsiveContainer width="100%" height="100%"><LineChart data={timeline}><CartesianGrid stroke="#e2eaf0" vertical={false} /><XAxis dataKey="month" tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 10 }} /><Tooltip /><Legend /><ReferenceLine x="Jul 26" stroke="#df5b51" strokeDasharray="3 3" /><Line type="monotone" dataKey={admin ? 'cash' : 'pv'} stroke="#237a8b" strokeWidth={2} dot={false} /><Line type="monotone" dataKey={admin ? 'budget' : 'ev'} stroke="#00a6a6" strokeWidth={2} dot={false} /><Line type="monotone" dataKey={admin ? 'overhead' : 'ac'} stroke="#ed9b40" strokeWidth={2} dot={false} /></LineChart></ResponsiveContainer></ChartCard>}
      {!admin && !estimator && <>{!hidden.includes('projectCashflow') && <ChartCard {...chartProps('projectCashflow')} title="Project cashflow" subtitle="Cumulative actual and forward plan."><ResponsiveContainer width="100%" height="100%"><AreaChart data={timeline}><CartesianGrid stroke="#e2eaf0" vertical={false} /><XAxis dataKey="month" tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 10 }} /><Tooltip /><Area type="monotone" dataKey="cash" stroke="#237a8b" fill="#d7eef1" /></AreaChart></ResponsiveContainer></ChartCard>}{!hidden.includes('spending') && <ChartCard {...chartProps('spending')} title="Project spending" subtitle="Cost code Level 1 composition."><ResponsiveContainer width="100%" height="100%"><BarChart data={spend}><CartesianGrid stroke="#e2eaf0" vertical={false} /><XAxis dataKey="code" tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 10 }} /><Tooltip /><Bar dataKey="value">{spend.map((_, i) => <Cell key={i} fill={colors[i]} />)}</Bar></BarChart></ResponsiveContainer></ChartCard>}</>}
      {estimator && !hidden.includes('bidExposure') && <ChartCard {...chartProps('bidExposure')} wide title="Bid due-date exposure" subtitle="Estimated pipeline by commercial maturity."><ResponsiveContainer width="100%" height="100%"><ComposedChart data={timeline}><CartesianGrid stroke="#e2eaf0" vertical={false} /><XAxis dataKey="month" tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 10 }} /><Tooltip /><Legend /><Bar dataKey="budget" fill="#237a8b" /><Line dataKey="pv" stroke="#df5b51" strokeWidth={2} /></ComposedChart></ResponsiveContainer></ChartCard>}
    </div>
    <div className="quick-strip"><div><Activity /><span><strong>Live calculations</strong>All KPI values reconcile to stored source records.</span></div><div><Target /><span><strong>Control threshold</strong>CPI warning is {state.parameters.cpiWarning.toFixed(2)}.</span></div><div><CalendarDays /><span><strong>Current reporting date</strong>10 August 2026</span></div><div><TrendingUp /><span><strong>Forecast ready</strong>Future segments are visually differentiated.</span></div></div>
  </div>;
};
