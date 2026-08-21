import { Archive, ArrowLeft, CalendarDays, Copy, Filter, Plus, Search, Trash2, Weight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge, Button, EmptyState, IconButton, SectionHeading } from '../components/ui';
import { calculateEstimate, formatMoney } from '../lib/calculations';
import { useApp } from '../state/AppContext';
import { EstimatorWorkspace } from './estimation/EstimatorWorkspace';

export const EstimationModule = () => {
  const { state, patchState, createEstimation, updateEstimation, deleteEstimation } = useApp();
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState('All');
  const active = state.estimations.find((x) => x.id === state.activeEstimationId);
  const filtered = useMemo(() => state.estimations.filter((x) => (scope === 'All' || x.scope === scope) && `${x.name} ${x.projectName} ${x.client}`.toLowerCase().includes(query.toLowerCase())), [state.estimations, query, scope]);
  if (active) return <EstimatorWorkspace estimate={active} onBack={() => patchState({ activeEstimationId: null })} />;
  const duplicate = (id: string) => {
    const source = state.estimations.find((x) => x.id === id); if (!source) return;
    const copy = { ...structuredClone(source), id: `EST-${crypto.randomUUID().slice(0, 8).toUpperCase()}`, name: `${source.name} · Copy`, status: 'Draft' as const, version: 1, updatedAt: new Date().toISOString() };
    patchState({ estimations: [copy, ...state.estimations] });
  };
  const rename = (id: string) => { const source = state.estimations.find((x) => x.id === id); const name = window.prompt('Rename estimation', source?.name); if (source && name?.trim()) updateEstimation({ ...source, name: name.trim() }); };
  return <div className="module-page estimation-library">
    <SectionHeading eyebrow="Bid estimation workspace" title="Estimation library" description="Create, compare and govern every commercial estimate from one workspace." actions={<Button variant="primary" onClick={() => createEstimation()}><Plus size={16} />New estimation</Button>} />
    <div className="library-toolbar"><span className="search search--large"><Search size={16} /><input aria-label="Search estimations" placeholder="Search project, client or case" value={query} onChange={(e) => setQuery(e.target.value)} /></span><label className="select-affix"><Filter size={15} /><select aria-label="Filter scope" value={scope} onChange={(e) => setScope(e.target.value)}><option>All</option>{[...new Set(state.estimations.map((x) => x.scope))].map((x) => <option key={x}>{x}</option>)}</select></label><span className="library-count">{filtered.length} of {state.estimations.length} cases</span></div>
    <div className="estimate-grid"><button type="button" className="estimate-card estimate-card--new" onClick={() => createEstimation()}><Plus /><strong>New Estimation</strong><p>Start with project basis, scope and estimating facilities.</p></button>{filtered.map((estimate) => { const result = calculateEstimate(estimate); const weight = estimate.components.reduce((s, x) => s + Number(x.weight || 0), 0); return <article className="estimate-card" key={estimate.id}><header><Badge tone={estimate.status === 'Approved' ? 'green' : estimate.status === 'In Review' ? 'amber' : 'neutral'}>{estimate.status}</Badge><span>v{estimate.version}</span></header><button type="button" className="estimate-card__main" onClick={() => patchState({ activeEstimationId: estimate.id })}><span className="eyebrow">{estimate.scope} · {estimate.portfolio}</span><strong>{estimate.name}</strong><p>{estimate.client}</p><div className="estimate-card__value">{formatMoney(result.finalBid, estimate.currency)}<small>Final bid</small></div><div className="estimate-card__meta"><span><CalendarDays size={13} />Due {estimate.bidDue}</span><span><Weight size={13} />{new Intl.NumberFormat().format(weight)} t</span></div></button><footer><button type="button" onClick={() => rename(estimate.id)}>Rename</button><IconButton label="Copy" onClick={() => duplicate(estimate.id)}><Copy size={14} /></IconButton><IconButton label="Archive" onClick={() => deleteEstimation(estimate.id)}><Trash2 size={14} /></IconButton></footer></article>; })}</div>
    {!filtered.length && <EmptyState title="No estimations found" detail="Clear the filters or create a new estimation." action={<Button onClick={() => { setQuery(''); setScope('All'); }}>Clear filters</Button>} />}
  </div>;
};
