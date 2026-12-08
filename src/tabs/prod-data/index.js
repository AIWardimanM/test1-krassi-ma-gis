import './prod-data.css';
import '../../ui/components.css';
import { el } from '../../utils/dom.js';
import { getSession, signOut } from '../../services/supabase.js';
import { fetchKontraktor, fetchProduksi } from '../../services/produksi-api.js';
import { renderLogin } from '../../ui/login.js';
import { mountDashboard } from './dashboard.js';

export function render(container) {
  let alive = true;
  let dashboard = null;

  async function start() {
    if (dashboard) { dashboard.destroy(); dashboard = null; }
    container.replaceChildren(el('p', { class: 'page muted', text: 'Memuat data produksi…' }));
    try {
      const session = await getSession();
      if (!alive) return;
      if (!session) { renderLogin(container, { onSuccess: start }); return; }

      const [kontraktor, rows] = await Promise.all([fetchKontraktor(), fetchProduksi()]);
      if (!alive) return;
      dashboard = mountDashboard(container, {
        kontraktor,
        rows,
        reload: fetchProduksi,
        onLogout: async () => { await signOut(); start(); },
      });
    } catch (err) {
      console.error(err);
      if (!alive) return;
      container.replaceChildren(el('div', { class: 'error-box', role: 'alert', text: `Data produksi gagal dimuat: ${err.message}` }));
    }
  }

  start();
  return () => { alive = false; if (dashboard) dashboard.destroy(); };
}
