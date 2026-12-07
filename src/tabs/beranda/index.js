import './beranda.css';
import { APP_NAME, APP_FULLNAME, APP_ORG } from '../../config.js';
import { checkConnection } from '../../services/supabase.js';
import { el } from '../../utils/dom.js';

const BADGE = { segera: 'Segera', cadangan: 'Cadangan' };

export function render(container, { tabs }) {
  const cards = tabs
    .filter((t) => t.id !== 'beranda')
    .map((t) =>
      el('a', { class: `card${t.status === 'cadangan' ? ' card-reserved' : ''}`, href: `#/${t.id}` }, [
        el('h2', { text: t.title }),
        el('p', { text: t.description }),
        BADGE[t.status] ? el('span', { class: 'badge', text: BADGE[t.status] }) : null,
      ])
    );

  const status = el('p', { class: 'conn', 'aria-live': 'polite', text: 'Memeriksa koneksi Supabase…' });

  container.replaceChildren(
    el('section', { class: 'page hero' }, [
      el('h1', { text: APP_NAME }),
      el('p', { class: 'subtitle', text: APP_FULLNAME }),
      el('p', { class: 'lead', text: 'Peta, desain tambang, data produksi, dan standar perusahaan dalam satu tempat. Pilih bagian yang ingin dibuka.' }),
      el('p', { class: 'org', text: APP_ORG }),
    ]),
    el('section', { class: 'page cards', 'aria-label': 'Menu' }, cards),
    el('footer', { class: 'page' }, [status])
  );

  checkConnection().then((r) => {
    status.textContent = r.message;
    status.dataset.state = r.state;
  });
}
