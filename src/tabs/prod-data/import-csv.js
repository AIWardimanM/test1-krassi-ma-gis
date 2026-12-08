import Papa from 'papaparse';
import { el } from '../../utils/dom.js';
import { downloadText } from '../../utils/download.js';
import { upsertProduksi } from '../../services/produksi-api.js';

const REQUIRED = ['tanggal', 'kontraktor', 'plan_ob', 'aktual_ob', 'plan_coal', 'aktual_coal'];
const NUM_FIELDS = ['plan_ob', 'aktual_ob', 'plan_coal', 'aktual_coal'];

const TEMPLATE = `${REQUIRED.join(',')}
2026-01-01,MKP,0,0,0,0
2026-01-01,RML,0,0,0,0
`;

export function parseDate(s) {
  const t = String(s ?? '').trim();
  let y, mo, d;
  let m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) [, y, mo, d] = m;
  else {
    m = t.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
    if (!m) return null;
    [, d, mo, y] = m;
  }
  const dt = new Date(Date.UTC(+y, +mo - 1, +d));
  if (dt.getUTCFullYear() !== +y || dt.getUTCMonth() !== +mo - 1 || dt.getUTCDate() !== +d) return null;
  return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

// Hanya angka biasa (titik untuk desimal). Kosong = NaN supaya tidak menimpa data lama dengan 0 tanpa sengaja.
export function parseNum(v) {
  const s = String(v ?? '').trim();
  return /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
}

export function validateRows(data, fields, codes) {
  const missing = REQUIRED.filter((h) => !fields.includes(h));
  if (missing.length) {
    return { rows: [], errors: [`Kolom wajib tidak ditemukan: ${missing.join(', ')}. Gunakan template CSV.`] };
  }
  const rows = [];
  const errors = [];
  const seen = new Set();

  data.forEach((raw, i) => {
    const bad = [];
    const tanggal = parseDate(raw.tanggal);
    if (!tanggal) bad.push('tanggal tidak valid (pakai 2026-06-15 atau 15/06/2026)');
    const kode = String(raw.kontraktor ?? '').trim().toUpperCase();
    if (!codes.includes(kode)) bad.push(`kontraktor "${raw.kontraktor ?? ''}" tidak dikenal (${codes.join(' / ')})`);
    const nums = {};
    for (const f of NUM_FIELDS) {
      const n = parseNum(raw[f]);
      if (Number.isNaN(n)) bad.push(`${f} harus angka (titik untuk desimal, tanpa pemisah ribuan, isi 0 jika nol)`);
      else nums[f] = n;
    }
    if (!bad.length) {
      const key = `${tanggal}|${kode}`;
      if (seen.has(key)) bad.push('duplikat tanggal dan kontraktor di dalam file');
      else seen.add(key);
    }
    if (bad.length) errors.push(`Baris ${i + 2}: ${bad.join('; ')}`);
    else rows.push({ tanggal, kontraktor: kode, ...nums });
  });
  return { rows, errors };
}

export function mountImport(host, { kontraktorCodes, onSaved }) {
  const fileInp = el('input', { type: 'file', accept: '.csv,text/csv', id: 'csv-file' });
  const info = el('div', { class: 'import-info', 'aria-live': 'polite' });
  const saveBtn = el('button', { type: 'button', class: 'btn btn-primary', text: 'Simpan ke database' });
  const tplBtn = el('button', { type: 'button', class: 'btn', text: 'Unduh template CSV' });
  saveBtn.disabled = true;
  let pending = null;

  tplBtn.addEventListener('click', () => downloadText('template-produksi.csv', TEMPLATE));

  fileInp.addEventListener('change', async () => {
    pending = null;
    saveBtn.disabled = true;
    info.replaceChildren();
    const file = fileInp.files[0];
    if (!file) return;

    const parsed = Papa.parse(await file.text(), {
      header: true,
      skipEmptyLines: 'greedy',
      transformHeader: (h) => h.replace(/^\uFEFF/, '').trim().toLowerCase(),
    });
    const { rows, errors } = validateRows(parsed.data, parsed.meta.fields ?? [], kontraktorCodes);

    if (errors.length) {
      const shown = errors.slice(0, 10);
      if (errors.length > 10) shown.push(`…dan ${errors.length - 10} kesalahan lainnya.`);
      info.replaceChildren(
        el('p', { class: 'form-msg', text: `File belum bisa disimpan. Perbaiki ${errors.length} kesalahan ini, lalu pilih file lagi:` }),
        el('ul', {}, shown.map((t) => el('li', { text: t })))
      );
      return;
    }
    if (!rows.length) {
      info.replaceChildren(el('p', { class: 'form-msg', text: 'File tidak berisi baris data.' }));
      return;
    }
    pending = rows;
    const dates = rows.map((r) => r.tanggal).sort();
    info.replaceChildren(
      el('p', { text: `${rows.length} baris siap disimpan (${dates[0]} sampai ${dates.at(-1)}). Baris dengan tanggal dan kontraktor yang sama akan menimpa data yang sudah ada.` })
    );
    saveBtn.disabled = false;
  });

  saveBtn.addEventListener('click', async () => {
    if (!pending) return;
    saveBtn.disabled = true;
    saveBtn.textContent = 'Menyimpan…';
    try {
      const total = pending.length;
      await upsertProduksi(pending, (done) => { saveBtn.textContent = `Menyimpan ${done}/${total}…`; });
      info.replaceChildren(el('p', { class: 'ok', text: `${total} baris berhasil disimpan.` }));
      pending = null;
      fileInp.value = '';
      await onSaved();
    } catch (err) {
      info.replaceChildren(el('p', { class: 'form-msg', text: `Gagal menyimpan: ${err.message}` }));
      saveBtn.disabled = !pending;
    } finally {
      saveBtn.textContent = 'Simpan ke database';
    }
  });

  host.replaceChildren(
    el('details', { class: 'panel import' }, [
      el('summary', { text: 'Unggah data produksi (CSV)' }),
      el('p', { class: 'muted', text: 'Kolom: tanggal, kontraktor, plan_ob, aktual_ob, plan_coal, aktual_coal. OB dalam BCM, batubara dalam ton. Angka ditulis polos, titik untuk desimal, tanpa pemisah ribuan. Isi 0 jika memang nol; sel kosong ditolak.' }),
      el('div', { class: 'import-row' }, [tplBtn, fileInp, saveBtn]),
      info,
    ])
  );
}
