import { ArrowLeft, BarChart3, Calculator, Download, FileInput, RotateCcw, Save, SlidersHorizontal } from 'lucide-react';
import { Badge, Button, IconButton } from '../../components/ui';
import { calculateEstimate, formatMoney } from '../../lib/calculations';
import { exportEstimatePdf } from '../../lib/exportPdf';
import { useApp } from '../../state/AppContext';
import type { EstimationCase } from '../../types';
import { BenchmarkStep } from './BenchmarkStep';
import { CostEstimationStep } from './CostEstimationStep';
import { ModelBasisStep } from './ModelBasisStep';
import { ScenarioStep } from './ScenarioStep';

const steps = [
  { id: 1, label: 'Model Basis', hint: 'Profile · Scope · Reference', icon: SlidersHorizontal },
  { id: 2, label: 'Cost Estimation', hint: 'EPC · Offshore · A/B', icon: Calculator },
  { id: 3, label: 'Benchmark', hint: 'Historical comparison', icon: BarChart3 },
  { id: 4, label: 'Scenario Analysis', hint: 'Base · Target · Risk', icon: FileInput },
] as const;

const zeroEstimate = (estimate: EstimationCase): EstimationCase => ({
  ...estimate,
  allocations: { ...estimate.allocations, ma: 0, engineering: 0, procurement: 0, fabrication: 0 },
  components: estimate.components.map((x) => ({ ...x, weight: 0, chosenRate: 0 })),
  costs: Object.fromEntries(Object.entries(estimate.costs).map(([key, value]) => [key, typeof value === 'number' || value === '' ? 0 : value])) as unknown as EstimationCase['costs'],
  offshore: Object.fromEntries(Object.entries(estimate.offshore).map(([key, value]) => [key, typeof value === 'number' || value === '' ? 0 : value])) as unknown as EstimationCase['offshore'],
  commercial: { profit: Object.fromEntries(Object.keys(estimate.commercial.profit).map((x) => [x, 0])), general: Object.fromEntries(Object.keys(estimate.commercial.general).map((x) => [x, 0])), risk: Object.fromEntries(Object.keys(estimate.commercial.risk).map((x) => [x, 0])) },
  detailedRows: estimate.detailedRows.map((x) => ({ ...x, qty: 0, unitRate: 0, factor: 0 })),
  scenarios: estimate.scenarios.map((x) => ({ ...x, contingencyPct: 0, profitPct: 0, generalPct: 0, riskPct: 0 })),
});

export const EstimatorWorkspace = ({ estimate, onBack }: { estimate: EstimationCase; onBack: () => void }) => {
  const { updateEstimation, saveStatus } = useApp();
  const result = calculateEstimate(estimate);
  const update = (patch: Partial<EstimationCase>) => updateEstimation({ ...estimate, ...patch });
  const reset = () => { if (window.confirm('Reset all numeric inputs in this estimation case to zero? Project, scope and selected components will be preserved.')) updateEstimation(zeroEstimate(estimate)); };
  return <div className="estimator-shell">
    <header className="estimator-header"><div className="estimator-header__identity"><Button onClick={onBack}><ArrowLeft size={15} />Library</Button><div><span className="eyebrow">{estimate.id} · Version {estimate.version}</span><input aria-label="Estimation name" value={estimate.name} onChange={(e) => update({ name: e.target.value })} /></div><Badge tone={estimate.status === 'Approved' ? 'green' : estimate.status === 'In Review' ? 'amber' : 'neutral'}>{estimate.status}</Badge></div><div className="estimator-header__actions"><span className="save-indicator"><Save size={14} />{saveStatus === 'saved' ? 'Autosaved' : 'Saving…'}</span><Button variant="danger" onClick={reset}><RotateCcw size={15} />Reset All</Button><Button variant="primary" onClick={() => exportEstimatePdf(estimate)}><Download size={15} />Extract All</Button></div></header>
    <div className="estimator-layout"><aside className="step-rail"><div className="step-rail__progress"><span style={{ height: `${((estimate.step - 1) / 3) * 100}%` }} /></div>{steps.map((step) => { const Icon = step.icon; return <button type="button" key={step.id} className={estimate.step === step.id ? 'is-active' : estimate.step > step.id ? 'is-complete' : ''} onClick={() => update({ step: step.id })}><span className="step-index">{String(step.id).padStart(2, '0')}</span><Icon size={17} /><span><strong>{step.label}</strong><small>{step.hint}</small></span></button>; })}<div className="step-rail__case"><span>Case value</span><strong>{formatMoney(result.finalBid, estimate.currency)}</strong><small>A {formatMoney(result.a, estimate.currency)} · B {formatMoney(result.b, estimate.currency)}</small></div></aside>
      <section className="estimator-workspace">{estimate.step === 1 && <ModelBasisStep estimate={estimate} update={update} />}{estimate.step === 2 && <CostEstimationStep estimate={estimate} update={update} />}{estimate.step === 3 && <BenchmarkStep estimate={estimate} update={update} />}{estimate.step === 4 && <ScenarioStep estimate={estimate} update={update} />}</section>
    </div>
  </div>;
};
