import { renderPlaceholder } from '../../ui/placeholder.js';

export function render(container, { tab }) {
  renderPlaceholder(container, { title: tab.title, note: 'Slot cadangan untuk fitur berikutnya.' });
}
