const FIELDS = ['plan_ob', 'aktual_ob', 'plan_coal', 'aktual_coal'];

// f = { year:'2026', month:'06', from:'2026-06-01', to:'2026-06-30', kontraktor:'MKP' } (kosong = semua)
export function applyFilters(rows, f) {
  return rows.filter((r) => {
    if (f.year && r.tanggal.slice(0, 4) !== f.year) return false;
    if (f.month && r.tanggal.slice(5, 7) !== f.month) return false;
    if (f.from && r.tanggal < f.from) return false;
    if (f.to && r.tanggal > f.to) return false;
    if (f.kontraktor && r.kontraktor !== f.kontraktor) return false;
    return true;
  });
}

export function groupKey(tanggal, by) {
  if (by === 'harian') return tanggal;
  if (by === 'bulanan') return tanggal.slice(0, 7);
  return tanggal.slice(0, 4);
}

export function aggregate(rows, by) {
  const map = new Map();
  for (const r of rows) {
    const key = groupKey(r.tanggal, by);
    let g = map.get(key);
    if (!g) {
      g = { key, plan_ob: 0, aktual_ob: 0, plan_coal: 0, aktual_coal: 0 };
      map.set(key, g);
    }
    for (const f of FIELDS) g[f] += r[f];
  }
  return [...map.values()].sort((a, b) => (a.key < b.key ? -1 : 1));
}

export function totals(groups) {
  const t = { plan_ob: 0, aktual_ob: 0, plan_coal: 0, aktual_coal: 0 };
  for (const g of groups) for (const f of FIELDS) t[f] += g[f];
  return t;
}

// Stripping ratio = OB (BCM) / batubara (ton)
export const strippingRatio = (ob, coal) => (coal > 0 ? ob / coal : null);
