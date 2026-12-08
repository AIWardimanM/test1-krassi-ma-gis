import Papa from 'papaparse';
import { el } from '../../utils/dom.js';
import { fmtGroupLabel, fmtInt, fmt2, fmtPct } from '../../utils/format.js';
import { strippingRatio } from './aggregate.js';

const HEAD = ['Periode', 'Plan OB (BCM)', 'Aktual OB (BCM)', 'Capaian OB', 'Plan batubara (ton)', 'Aktual batubara (ton)', 'Capaian batubara', 'SR aktual'];

function cells(label, g) {
  const sr = strippingRatio(g.aktual_ob, g.aktual_coal);
  return [
    label,
    fmtInt(g.plan_ob), fmtInt(g.aktual_ob), fmtPct(g.aktual_ob, g.plan_ob),
    fmtInt(g.plan_coal), fmtInt(g.aktual_coal), fmtPct(g.aktual_coal, g.plan_coal),
    sr == null ? '-' : fmt2(sr),
  ];
}

function row(values) {
  return el('tr', {}, values.map((v, i) =>
    i === 0 ? el('th', { scope: 'row', text: v }) : el('td', { class: 'num', text: v })
  ));
}

export function renderTable(host, groups, tot) {
  if (!groups.length) {
    host.replaceChildren(el('p', { class: 'empty panel', text: 'Tidak ada data untuk filter ini. Ubah filter, atau unggah data CSV di bagian bawah.' }));
    return;
  }
  const table = el('table', { class: 'data-table' }, [
    el('caption', { class: 'sr-only', text: 'Tabel produksi menurut periode' }),
    el('thead', {}, [el('tr', {}, HEAD.map((h, i) => el('th', { scope: 'col', class: i ? 'num' : '', text: h })))]),
    el('tbody', {}, groups.map((g) => row(cells(fmtGroupLabel(g.key), g)))),
    el('tfoot', {}, [row(cells('Total', tot))]),
  ]);
  host.replaceChildren(el('div', { class: 'table-wrap', tabindex: '0', role: 'region', 'aria-label': 'Tabel produksi, dapat digulir' }, [table]));
}

// Pemisah ";" agar langsung rapi di Excel berbahasa Indonesia. Impor CSV mengenali ";" otomatis.
export function tableToCsv(groups) {
  const fields = ['periode', 'plan_ob', 'aktual_ob', 'plan_coal', 'aktual_coal'];
  const data = groups.map((g) => [g.key, g.plan_ob, g.aktual_ob, g.plan_coal, g.aktual_coal]);
  return '\uFEFF' + Papa.unparse({ fields, data }, { delimiter: ';' });
}
