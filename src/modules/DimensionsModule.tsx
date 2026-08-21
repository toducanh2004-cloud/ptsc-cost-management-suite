import { ArrowLeft, Boxes, Building2, CircleDollarSign, Factory, FolderTree, Plus, Search, UsersRound } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DataExplorer } from '../components/DataExplorer';
import { Button, SectionHeading } from '../components/ui';
import { useApp } from '../state/AppContext';

const groupIcons = { Core: FolderTree, 'Project taxonomy': Factory, 'Cost taxonomy': CircleDollarSign, Organization: UsersRound };

export const DimensionsModule = () => {
  const { state, account, updateDimension } = useApp();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const selected = state.dimensions.find((x) => x.id === selectedId);
  const grouped = useMemo(() => state.dimensions.filter((x) => x.name.toLowerCase().includes(query.toLowerCase())).reduce<Record<string, typeof state.dimensions>>((result, definition) => {
    (result[definition.group] ??= []).push(definition);
    return result;
  }, {}), [state.dimensions, query]);
  if (selected) return <div className="module-page"><Button onClick={() => setSelectedId(null)}><ArrowLeft size={15} />Back to Dimensions</Button><DataExplorer {...selected} readOnly={account?.role !== 'Administrator'} onChange={(rows) => updateDimension({ ...selected, rows })} /></div>;
  return <div className="module-page">
    <SectionHeading eyebrow="Single source of truth" title="Dimensions" description="Govern the classifications shared by estimation, project controls and reporting." actions={<span className="search search--large"><Search size={16} /><input aria-label="Search dimensions" placeholder="Search dimensions" value={query} onChange={(e) => setQuery(e.target.value)} /></span>} />
    {Object.entries(grouped).map(([group, definitions]) => { const Icon = groupIcons[group as keyof typeof groupIcons] ?? Boxes; return <section className="card-section" key={group}><header><Icon size={18} /><div><h2>{group}</h2><p>{definitions?.length} governed dimensions</p></div></header><div className="entity-grid">{definitions?.map((definition) => <button type="button" className="entity-card" key={definition.id} onClick={() => setSelectedId(definition.id)}><div className="entity-card__icon"><Building2 size={19} /></div><span className="entity-card__count">{definition.rows.length} records</span><strong>{definition.name}</strong><p>{definition.description}</p><span className="entity-card__action">Open dimension <ArrowLeft size={14} /></span></button>)}</div></section>; })}
    <div className="info-callout"><Plus size={18} /><div><strong>Need another classification?</strong><p>Administrator can extend the model with governed records inside the relevant dimension. Custom asset, component and facility values remain traceable.</p></div></div>
  </div>;
};
