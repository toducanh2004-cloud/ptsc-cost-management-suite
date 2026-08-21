import { jsPDF } from 'jspdf';
import { calculateEstimate, calculateScenario } from './calculations';
import type { EstimationCase } from '../types';

const money = (value: number) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(value);

export const exportEstimatePdf = (estimate: EstimationCase) => {
  const result = calculateEstimate(estimate);
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const navy = '#071d2b'; const teal = '#008f95'; const light = '#edf4f6'; const coral = '#df5b51';
  doc.setFillColor(navy); doc.rect(0, 0, 297, 23, 'F');
  doc.setTextColor('#ffffff'); doc.setFont('helvetica', 'bold'); doc.setFontSize(16); doc.text('PTSC M&C  |  COST ESTIMATE EXECUTIVE SHEET', 12, 10);
  doc.setFontSize(8); doc.setFont('helvetica', 'normal'); doc.text(`${estimate.name}  ·  Version ${estimate.version}  ·  ${estimate.status}  ·  ${estimate.currency}`, 12, 17);
  doc.text(`Generated ${new Date().toLocaleString('en-GB')}  |  Synthetic prototype data`, 285, 17, { align: 'right' });

  const section = (x: number, y: number, w: number, title: string, index: string) => {
    doc.setFillColor(light); doc.rect(x, y, w, 9, 'F'); doc.setDrawColor('#c8d8df'); doc.rect(x, y, w, 9);
    doc.setTextColor(teal); doc.setFont('helvetica', 'bold'); doc.setFontSize(7); doc.text(index, x + 4, y + 5.7);
    doc.setTextColor(navy); doc.setFontSize(9); doc.text(title.toUpperCase(), x + 14, y + 5.8);
  };
  const line = (x: number, y: number, label: string, value: string, w = 61) => {
    doc.setTextColor('#526b79'); doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.text(label, x, y);
    doc.setTextColor(navy); doc.setFont('helvetica', 'bold'); doc.text(value, x + w, y, { align: 'right' });
  };

  section(10, 28, 68, 'Model Basis', '01');
  line(14, 43, 'Project', estimate.projectName); line(14, 49, 'Client', estimate.client); line(14, 55, 'Scope / Industry', `${estimate.scope} / ${estimate.industry}`);
  line(14, 61, 'Approach', estimate.approach.replace('Level ', 'L')); line(14, 67, 'Bid due', estimate.bidDue);
  doc.setDrawColor('#d7e2e7'); doc.line(14, 72, 74, 72); doc.setFontSize(7); doc.setTextColor(teal); doc.text('SELECTED COMPONENTS', 14, 78);
  estimate.components.slice(0, 4).forEach((item, index) => line(14, 85 + index * 7, `${item.facilityCode} · ${item.component}`, `${money(Number(item.weight) || 0)} t × ${money(Number(item.chosenRate) || 0)}`, 60));
  line(14, 119, 'Allocation M&A / E / P / C', `${estimate.allocations.ma}% / ${estimate.allocations.engineering}% / ${estimate.allocations.procurement}% / ${estimate.allocations.fabrication}%`, 60);

  section(83, 28, 100, 'Cost Estimation', '02');
  const cards = [
    ['EPC NET', result.epcNet], ['OFFSHORE', result.offshoreNet], ['A · BDA NET', result.a], ['B · COMPANY', result.b], ['FINAL BID', result.finalBid],
  ] as const;
  cards.forEach(([label, value], index) => { const x = 87 + (index % 3) * 31; const y = 42 + Math.floor(index / 3) * 20; doc.setFillColor(index === 4 ? teal : '#f7fafb'); doc.rect(x, y, 28, 16, 'F'); doc.setDrawColor('#c8d8df'); doc.rect(x, y, 28, 16); doc.setTextColor(index === 4 ? '#ffffff' : '#526b79'); doc.setFontSize(5.8); doc.text(label, x + 3, y + 5); doc.setFontSize(8); doc.setFont('helvetica', 'bold'); doc.text(`${estimate.currency} ${money(value)}`, x + 3, y + 12); });
  doc.setTextColor(teal); doc.setFontSize(7); doc.text('SCOPE RECONCILIATION', 87, 84);
  const scopeRows: [string, number][] = [['M&A', result.ma], ['Engineering', result.engineering], ['Procurement', result.procurement], ['Fabrication + Precom', result.fabricationTotal], ['T&I', result.ti], ['HUC', result.huc]];
  scopeRows.forEach(([label, value], i) => line(87, 92 + i * 6, label, `${estimate.currency} ${money(value)}`, 87));
  line(87, 132, 'Escalation / BDA reserve', `${estimate.costs.escalation}% / ${estimate.costs.bdaReserve}%`, 87);
  line(87, 138, 'Gross-up default (General / Risk)', `${estimate.commercial.general.MA}% / ${estimate.commercial.risk.MA}%`, 87);

  section(188, 28, 99, 'Benchmark', '03');
  doc.setTextColor('#526b79'); doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.text('Reference rate positioning (USD/ton)', 192, 43);
  estimate.components.slice(0, 4).forEach((item, i) => {
    const y = 51 + i * 16; const min = item.rangeMin; const max = item.rangeMax; const value = Number(item.chosenRate) || 0; const ratio = Math.max(0, Math.min(1, (value - min) / Math.max(1, max - min)));
    doc.setTextColor(navy); doc.setFont('helvetica', 'bold'); doc.text(`${item.facilityCode} · ${item.component}`, 192, y);
    doc.setFillColor('#dce7eb'); doc.rect(192, y + 3, 70, 3, 'F'); doc.setFillColor(value < min || value > max ? coral : teal); doc.rect(192, y + 3, 70 * ratio, 3, 'F');
    doc.setFont('helvetica', 'normal'); doc.setFontSize(6); doc.text(`${money(min)}  |  chosen ${money(value)}  |  ${money(max)}`, 192, y + 11);
  });
  line(192, 122, 'Eligible allocation sample rule', 'E / EP / PC / pC / ePC / EPC', 88);
  line(192, 129, 'Matching priority', 'Industry > Client > Asset', 88);
  line(192, 136, 'Snapshot', estimate.benchmarkImportedAt ? 'Imported from Cost Estimation' : 'Not refreshed', 88);

  section(10, 151, 277, 'Scenario Analysis', '04');
  const scenarioResults = estimate.scenarios.map((scenario) => ({ scenario, value: calculateScenario(result.a, scenario) }));
  const maxFinal = Math.max(...scenarioResults.map((x) => x.value.final), 1);
  scenarioResults.slice(0, 5).forEach(({ scenario, value }, i) => {
    const x = 14 + i * 54; const barWidth = 44 * value.final / maxFinal;
    doc.setTextColor(navy); doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.text(scenario.name, x, 165);
    doc.setFillColor(light); doc.rect(x, 170, 44, 7, 'F'); doc.setFillColor(i === 0 ? '#2f78b7' : i === 1 ? teal : coral); doc.rect(x, 170, barWidth, 7, 'F');
    doc.setFontSize(7); doc.text(`${estimate.currency} ${money(value.final)}`, x, 184); doc.setTextColor('#526b79'); doc.setFont('helvetica', 'normal'); doc.setFontSize(6); doc.text(`A ${money(value.a)} · B ${money(value.b)}`, x, 190); doc.text(`Profit ${scenario.profitPct}% · G/R ${scenario.generalPct}%/${scenario.riskPct}%`, x, 196);
  });
  doc.setTextColor('#718794'); doc.setFontSize(5.5); doc.text('All values are live calculations from the local prototype. Company General Cost and Risk are grossed up on Final Contract Value.', 285, 204, { align: 'right' });
  doc.save(`${estimate.id}_${estimate.name.replaceAll(/[^a-zA-Z0-9]+/g, '_')}.pdf`);
};
