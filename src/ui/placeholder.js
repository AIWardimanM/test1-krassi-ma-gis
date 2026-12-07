import { el } from '../utils/dom.js';

// Halaman sementara untuk tab yang belum dibuat.
export function renderPlaceholder(container, { title, note }) {
  container.replaceChildren(
    el('section', { class: 'page placeholder' }, [
      el('h1', { text: title }),
      el('p', { class: 'lead', text: 'Bagian ini belum dibuat.' }),
      note ? el('p', { class: 'muted', text: note }) : null,
    ])
  );
}
