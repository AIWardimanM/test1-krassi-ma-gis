import { DEFAULT_TAB } from './config.js';
import { el } from './utils/dom.js';

// Peta id tab -> modul. Huruf besar/kecil nama folder HARUS sama persis
// (Windows tidak peduli, tetapi Vercel/Linux peduli).
const loaders = {
  beranda: () => import('./tabs/beranda/index.js'),
  peta: () => import('./tabs/peta/index.js'),
  desain: () => import('./tabs/desain/index.js'),
  'mip-data': () => import('./tabs/MIP-data/index.js'),
  'rumus-standar': () => import('./tabs/rumus-standar/index.js'),
  'prod-data': () => import('./tabs/prod-data/index.js'),
  'reserved-2': () => import('./tabs/reserved-2/index.js'),
};

function currentId() {
  return location.hash.replace(/^#\/?/, '').split(/[/?]/)[0];
}

export function startRouter({ content, tabs, onChange }) {
  let cleanup = null;
  let token = 0;

  async function render() {
    const id = currentId();
    const tab = tabs.find((t) => t.id === id);
    if (!tab || !loaders[id]) {
      location.replace(`#/${DEFAULT_TAB}`);
      return;
    }

    const mine = ++token;
    if (cleanup) { cleanup(); cleanup = null; }
    onChange(id);
    content.replaceChildren(el('p', { class: 'page muted', text: 'Memuat…' }));

    try {
      const mod = await loaders[id]();
      if (mine !== token) return; // pengguna sudah pindah tab
      content.replaceChildren();
      // tab boleh mengembalikan fungsi pembersih (mis. untuk menutup peta)
      const result = await mod.render(content, { tabs, tab });
      if (mine !== token) { if (typeof result === 'function') result(); return; }
      cleanup = typeof result === 'function' ? result : null;
      document.title = `${tab.title} | Krassi MA-GIS`;
      content.focus({ preventScroll: true });
    } catch (err) {
      console.error(err);
      if (mine !== token) return;
      content.replaceChildren(
        el('div', { class: 'error-box', role: 'alert', text: `Tab "${tab.title}" gagal dimuat. Muat ulang halaman, atau periksa konsol browser.` })
      );
    }
  }

  window.addEventListener('hashchange', render);
  render();
}
