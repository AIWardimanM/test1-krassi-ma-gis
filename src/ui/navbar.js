import { APP_NAME, APP_FULLNAME, DEFAULT_TAB } from '../config.js';
import { el } from '../utils/dom.js';

export function createNavbar(host, tabs) {
  const links = new Map();

  const brand = el('a', { class: 'brand', href: `#/${DEFAULT_TAB}`, 'aria-label': `${APP_NAME}, ke Beranda` }, [
    el('span', { class: 'brand-logo', role: 'img', 'aria-label': 'Tempat logo', text: 'LOGO' }),
    el('span', {}, [
      el('div', { class: 'brand-name', text: APP_NAME }),
      el('div', { class: 'brand-sub', text: APP_FULLNAME }),
    ]),
  ]);

  const nav = el('nav', { class: 'nav-links', 'aria-label': 'Tab utama' });
  for (const tab of tabs) {
    const a = el('a', { href: `#/${tab.id}`, text: tab.title });
    links.set(tab.id, a);
    nav.append(a);
  }

  host.replaceChildren(el('div', { class: 'nav-inner' }, [brand, nav]));

  function setActive(id) {
    for (const [tabId, a] of links) {
      if (tabId === id) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
  }
  return { setActive };
}
