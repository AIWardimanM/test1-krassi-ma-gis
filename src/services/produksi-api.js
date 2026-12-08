import { supabase } from './supabase.js';

function db() {
  if (!supabase) throw new Error('Supabase belum diatur.');
  return supabase;
}

const num = (v) => Number(v) || 0;
const normalize = (r) => ({
  tanggal: String(r.tanggal).slice(0, 10),
  kontraktor: r.kontraktor,
  plan_ob: num(r.plan_ob),
  aktual_ob: num(r.aktual_ob),
  plan_coal: num(r.plan_coal),
  aktual_coal: num(r.aktual_coal),
});

export async function fetchKontraktor() {
  const { data, error } = await db().from('kontraktor').select('kode,nama').eq('aktif', true).order('kode');
  if (error) throw error;
  return data;
}

// Supabase membatasi 1000 baris per permintaan, jadi diambil per halaman.
export async function fetchProduksi() {
  const PAGE = 1000;
  const rows = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await db()
      .from('produksi')
      .select('tanggal,kontraktor,plan_ob,aktual_ob,plan_coal,aktual_coal')
      .order('tanggal', { ascending: true })
      .order('kontraktor', { ascending: true })
      .range(from, from + PAGE - 1);
    if (error) throw error;
    rows.push(...data);
    if (data.length < PAGE) break;
  }
  return rows.map(normalize);
}

// Baris dengan (tanggal, kontraktor) yang sama akan menimpa data lama.
export async function upsertProduksi(rows, onProgress) {
  const CHUNK = 500;
  for (let i = 0; i < rows.length; i += CHUNK) {
    const { error } = await db()
      .from('produksi')
      .upsert(rows.slice(i, i + CHUNK), { onConflict: 'tanggal,kontraktor' });
    if (error) throw error;
    if (onProgress) onProgress(Math.min(i + CHUNK, rows.length), rows.length);
  }
}
