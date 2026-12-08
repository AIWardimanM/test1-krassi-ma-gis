import { el } from '../../utils/dom.js';
import { MONTHS_LONG, fmtInt, fmt2, fmtPct } from '../../utils/format.js';
import { downloadText } from '../../utils/download.js';
import { applyFilters, aggregate, totals, strippingRatio } from './aggregate.js';
import { renderTable, tableToCsv } from './table.js';
import { createChart, updateChart } from './chart.js';
import { mountImport } from './import-csv.js';

const field = (label, control) => el('label', { class: 'field' }, [el('span', { text: label }), control]);
const kpi = (label, value, sub) =>
  el('div', { class: 'panel kpi' }, [el('div', { class: 'kpi-label', text: label }), el('div', { class: 'kpi-value', text: value }), el('div', { class: 'kpi-sub', text: sub })]);
const chartCard = (title, canvas) =>
  el('section', { class: 'panel' }, [el('h2', { text: title }), el('div', { class: 'chart-box' }, [canvas])]);

export function mountDashboard(container, { kontraktor, rows: initialRows, reload, onLogout }) {
  let rows = initialRows;
  let groupTouched = false;
  let lastGroups = [];
  const yearsOf = () => [...new Set(rows.map((r) => r.tanggal.slice(0, 4)))].sort();
  const state = { year: yearsOf().at(-1) ?? '', month: '', from: '', to: '', kontraktor: '', by: 'bulanan' };

  // ----- kontrol filter -----
  const yearSel = el('select');
  const monthSel = el('select', {}, [
    el('option', { value: '', text: 'Semua' }),
    ...MONTHS_LONG.map((n, i) => el('option', { value: String(i + 1).padStart(2, '0'), text: n })),
  ]);
  const fromInp = el('input', { type: 'date' });
  const toInp = el('input', { type: 'date' });
  const bySel = el('select', {}, [
    el('option', { value: 'harian', text: 'Harian' }),
    el('option', { value: 'bulanan', text: 'Bulanan' }),
    el('option', { value: 'tahunan', text: 'Tahunan' }),
  ]);
  bySel.value = state.by;

  function fillYears() {
    const ys = yearsOf();
    yearSel.replaceChildren(el('option', { value: '', text: 'Semua' }), ...ys.map((y) => el('option', { value: y, text: y })));
    if (state.year && !ys.includes(state.year)) state.year = ys.at(-1) ?? '';
    yearSel.value = state.year;
  }
  fillYears();

  yearSel.addEventListener('change', () => { state.year = yearSel.value; update(); });
  monthSel.addEventListener('change', () => {
    state.month = monthSel.value;
    if (!groupTouched) { state.by = state.month ? 'harian' : 'bulanan'; bySel.value = state.by; }
    update();
  });
  fromInp.addEventListener('change', () => { state.from = fromInp.value; update(); });
  toInp.addEventListener('change', () => { state.to = toInp.value; update(); });
  bySel.addEventListener('change', () => { groupTouched = true; state.by = bySel.value; update(); });

  const chipDefs = [{ kode: '', label: 'Semua' }, ...kontraktor.map((k) => ({ kode: k.kode, label: k.kode }))];
  const chips = chipDefs.map((c) => {
    const b = el('button', { type: 'button', class: 'chip', text: c.label });
    b.addEventListener('click', () => { state.kontraktor = c.kode; syncChips(); update(); });
    return [c.kode, b];
  });
  const syncChips = () => chips.forEach(([kode, b]) => b.setAttribute('aria-pressed', String(kode === state.kontraktor)));
  syncChips();

  // ----- tempat hasil -----
  const kpiHost = el('div', { class: 'kpis' });
  const tableHost = el('div');
  const importHost = el('div');
  const canvasOb = el('canvas', { role: 'img', 'aria-label': 'Grafik batang plan dan aktual OB' });
  const canvasCoal = el('canvas', { role: 'img', 'aria-label': 'Grafik batang plan dan aktual batubara' });

  const exportBtn = el('button', { type: 'button', class: 'btn btn-ghost', text: 'Ekspor CSV' });
  exportBtn.addEventListener('click', () => {
    if (!lastGroups.length) return;
    downloadText(`prod-data-${state.by}-${new Date().toISOString().slice(0, 10)}.csv`, tableToCsv(lastGroups));
  });
  const logoutBtn = el('button', { type: 'button', class: 'btn', text: 'Keluar' });
  logoutBtn.addEventListener('click', onLogout);

  container.replaceChildren(
    el('section', { class: 'page pd' }, [
      el('div', { class: 'pd-head' }, [
        el('div', {}, [el('h1', { text: 'Prod-data' }), el('p', { class: 'muted', text: 'Plan dan aktual produksi. OB dalam BCM, batubara dalam ton.' })]),
        el('div', { class: 'pd-actions' }, [exportBtn, logoutBtn]),
      ]),
      el('div', { class: 'filters panel', role: 'group', 'aria-label': 'Filter produksi' }, [
        field('Tahun', yearSel),
        field('Bulan', monthSel),
        field('Dari tanggal', fromInp),
        field('Sampai tanggal', toInp),
        el('div', { class: 'field', role: 'group', 'aria-label': 'Kontraktor' }, [el('span', { text: 'Kontraktor' }), el('div', { class: 'chips' }, chips.map(([, b]) => b))]),
        field('Tampilkan per', bySel),
      ]),
      kpiHost,
      el('div', { class: 'charts' }, [chartCard('Plan vs aktual OB (BCM)', canvasOb), chartCard('Plan vs aktual batubara (ton)', canvasCoal)]),
      tableHost,
      importHost,
    ])
  );

  const chartOb = createChart(canvasOb, 'BCM');
  const chartCoal = createChart(canvasCoal, 'ton');

  mountImport(importHost, {
    kontraktorCodes: kontraktor.map((k) => k.kode),
    onSaved: async () => { rows = await reload(); fillYears(); update(); },
  });

  function update() {
    const groups = aggregate(applyFilters(rows, state), state.by);
    const t = totals(groups);
    lastGroups = groups;

    const srA = strippingRatio(t.aktual_ob, t.aktual_coal);
    const srP = strippingRatio(t.plan_ob, t.plan_coal);
    kpiHost.replaceChildren(
      kpi('Aktual OB', `${fmtInt(t.aktual_ob)} BCM`, `${fmtPct(t.aktual_ob, t.plan_ob)} dari plan ${fmtInt(t.plan_ob)} BCM`),
      kpi('Aktual batubara', `${fmtInt(t.aktual_coal)} ton`, `${fmtPct(t.aktual_coal, t.plan_coal)} dari plan ${fmtInt(t.plan_coal)} ton`),
      kpi('Stripping ratio aktual', srA == null ? '-' : fmt2(srA), srP == null ? 'plan: -' : `plan: ${fmt2(srP)}`)
    );
    renderTable(tableHost, groups, t);
    updateChart(chartOb, groups, 'plan_ob', 'aktual_ob');
    updateChart(chartCoal, groups, 'plan_coal', 'aktual_coal');
    exportBtn.disabled = !groups.length;
  }
  update();

  return { destroy() { chartOb.destroy(); chartCoal.destroy(); } };
}
