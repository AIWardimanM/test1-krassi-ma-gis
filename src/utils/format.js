export const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
export const MONTHS_LONG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

const nf0 = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });
const nf2 = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 });

export const fmtInt = (n) => nf0.format(n);
export const fmt2 = (n) => nf2.format(n);
export const fmtPct = (aktual, plan) => (plan > 0 ? `${nf0.format((aktual / plan) * 100)}%` : '-');

// Kunci periode: "2026-06-15" (harian), "2026-06" (bulanan), "2026" (tahunan)
export function fmtGroupLabel(key) {
  const [y, m, d] = key.split('-');
  if (d) return `${d} ${MONTHS_SHORT[Number(m) - 1]} ${y}`;
  if (m) return `${MONTHS_SHORT[Number(m) - 1]} ${y}`;
  return y;
}
