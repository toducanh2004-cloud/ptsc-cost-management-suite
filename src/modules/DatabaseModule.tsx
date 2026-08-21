import { ArrowLeft, BarChartBig, CirclePlus, Database, FileSpreadsheet, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DataExplorer } from '../components/DataExplorer';
import { Button, Field, Modal, SectionHeading } from '../components/ui';
import { useApp } from '../state/AppContext';
import type { DataRecord, DatasetDefinition, HistoricalReference } from '../types';

const groups: DatasetDefinition['group'][] = ['Cost Data', 'Subcontract Data', 'Project Data', 'Norm Data', 'External Data'];
const referenceColumns = ['project', 'client', 'industry', 'market', 'year', 'status', 'contractScope', 'bidValue', 'MA%', 'E%', 'P%', 'C%', 'TI%', 'HUC%', 'asset', 'component', 'facilityCode', 'weightTon', 'fabRateUSDPerTon', 'source'];
const refToRecord = (ref: HistoricalReference): DataRecord => ({ id: ref.id, project: ref.project, client: ref.client, industry: ref.industry, market: ref.market, year: ref.year, status: ref.status, contractScope: ref.contractScope, bidValue: ref.bidValue, 'MA%': ref.maPct, 'E%': ref.ePct, 'P%': ref.pPct, 'C%': ref.cPct, 'TI%': ref.tiPct, 'HUC%': ref.hucPct, asset: ref.asset, component: ref.component, facilityCode: ref.facilityCode, weightTon: ref.weightTon, fabRateUSDPerTon: ref.fabRateUSDPerTon, source: ref.source });
const recordToRef = (item: DataRecord): HistoricalReference => ({ id: item.id, project: String(item.project), client: String(item.client), industry: String(item.industry), market: String(item.market), year: Number(item.year), status: String(item.status), contractScope: String(item.contractScope), bidValue: Number(item.bidValue), maPct: Number(item['MA%']), ePct: Number(item['E%']), pPct: Number(item['P%']), cPct: Number(item['C%']), tiPct: Number(item['TI%']), hucPct: Number(item['HUC%']), asset: String(item.asset), component: String(item.component), facilityCode: String(item.facilityCode), weightTon: Number(item.weightTon), fabRateUSDPerTon: Number(item.fabRateUSDPerTon), source: String(item.source) });

export const DatabaseModule = () => {
  const { state, account, updateDataset, patchState } = useApp();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [addGroup, setAddGroup] = useState<DatasetDefinition['group'] | null>(null);
  const [newName, setNewName] = useState('');
  const selected = state.datasets.find((x) => x.id === selectedId);
  const historicalSelected = selectedId === 'historical-reference';
  const canEdit = account?.role === 'Administrator' || account?.role === 'Cost Estimator';
  if (selected) return <div className="module-page"><Button onClick={() => setSelectedId(null)}><ArrowLeft size={15} />Back to Database</Button><DataExplorer {...selected} readOnly={account?.role !== 'Administrator'} onChange={(rows) => updateDataset({ ...selected, rows })} /></div>;
  if (historicalSelected) return <div className="module-page"><Button onClick={() => setSelectedId(null)}><ArrowLeft size={15} />Back to Database</Button><DataExplorer name="Historical Estimate & Bid Reference" description="Shared source for Model Basis and Benchmark. All records are synthetic and traceable." columns={referenceColumns} rows={state.historicalReferences.map(refToRecord)} readOnly={!canEdit} onChange={(rows) => patchState({ historicalReferences: rows.map(recordToRef) })} /></div>;
  const filtered = useMemo(() => state.datasets.filter((x) => x.name.toLowerCase().includes(query.toLowerCase())), [state.datasets, query]);
  const addDataset = () => {
    if (!newName.trim() || !addGroup) return;
    const definition: DatasetDefinition = { id: `custom-${crypto.randomUUID().slice(0, 8)}`, group: addGroup, name: newName.trim(), description: 'Custom governed dataset.', columns: ['Record ID', 'Name', 'Unit', 'Value', 'Source'], rows: [] };
    patchState({ datasets: [...state.datasets, definition] }); setAddGroup(null); setNewName('');
  };
  return <div className="module-page">
    <SectionHeading eyebrow="Cost intelligence repository" title="Database" description="Traceable rates, quotes, norms, project references and external indices." actions={<span className="search search--large"><Search size={16} /><input aria-label="Search datasets" placeholder="Search datasets" value={query} onChange={(e) => setQuery(e.target.value)} /></span>} />
    {groups.map((group) => {
      const defs = filtered.filter((x) => x.group === group); const includeHistorical = group === 'Project Data' && 'Historical Estimate & Bid Reference'.toLowerCase().includes(query.toLowerCase());
      return <section className="database-group" key={group}><header><div><Database size={18} /><span><strong>{group}</strong><small>{defs.length + (includeHistorical ? 1 : 0)} datasets</small></span></div></header><div className="dataset-grid">
        {includeHistorical && <button type="button" className="dataset-card dataset-card--featured" onClick={() => setSelectedId('historical-reference')}><BarChartBig /><span className="badge badge--teal">Shared reference</span><strong>Historical Estimate & Bid Reference</strong><p>52 observations · scope allocation · component fabrication rates</p><small>Updated 10 Aug 2026</small></button>}
        {defs.map((dataset) => <button type="button" className="dataset-card" key={dataset.id} onClick={() => setSelectedId(dataset.id)}><FileSpreadsheet /><span className="badge badge--neutral">{dataset.rows.length} records</span><strong>{dataset.name}</strong><p>{dataset.description}</p><small>Traceable demo sources</small></button>)}
        {account?.role === 'Administrator' && <button type="button" className="dataset-card dataset-card--add" onClick={() => setAddGroup(group)}><CirclePlus /><strong>Add Database</strong><p>Create a custom governed dataset in {group}.</p></button>}
      </div></section>;
    })}
    {addGroup && <Modal title={`Add dataset · ${addGroup}`} onClose={() => setAddGroup(null)}><Field label="Dataset name"><input autoFocus value={newName} onChange={(e) => setNewName(e.target.value)} /></Field><div className="modal-actions"><Button onClick={() => setAddGroup(null)}>Cancel</Button><Button variant="primary" onClick={addDataset}>Create dataset</Button></div></Modal>}
  </div>;
};
