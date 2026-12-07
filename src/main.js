import './ui/styles.css';
import { TABS_URL } from './config.js';
import { createNavbar } from './ui/navbar.js';
import { startRouter } from './router.js';
import { el } from './utils/dom.js';

async function boot() {
  const content = document.getElementById('content');
  const navHost = document.getElementById('navbar');

  let tabs;
  try {
    const res = await fetch(TABS_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    tabs = await res.json();
  } catch (err) {
    console.error(err);
    content.replaceChildren(
      el('div', { class: 'error-box', role: 'alert', text: 'Daftar tab (public/data/tabs.json) gagal dimuat.' })
    );
    return;
  }

  const navbar = createNavbar(navHost, tabs);
  startRouter({ content, tabs, onChange: navbar.setActive });
}

boot();
