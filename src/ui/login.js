import '../ui/components.css';
import { el } from '../utils/dom.js';
import { signIn } from '../services/supabase.js';

export function renderLogin(container, { onSuccess }) {
  const email = el('input', { id: 'login-email', type: 'email', required: true, autocomplete: 'username' });
  const pass = el('input', { id: 'login-pass', type: 'password', required: true, autocomplete: 'current-password' });
  const msg = el('p', { class: 'form-msg', role: 'alert' });
  const btn = el('button', { type: 'submit', class: 'btn btn-primary', text: 'Masuk' });

  const form = el('form', { class: 'login-card' }, [
    el('h1', { text: 'Masuk' }),
    el('p', { class: 'muted', text: 'Bagian ini hanya untuk pengguna yang sudah memiliki akun.' }),
    el('label', { for: 'login-email', text: 'Email' }),
    email,
    el('label', { for: 'login-pass', text: 'Password' }),
    pass,
    msg,
    btn,
  ]);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    btn.disabled = true;
    msg.textContent = '';
    try {
      await signIn(email.value.trim(), pass.value);
      onSuccess();
    } catch (err) {
      msg.textContent = /invalid login/i.test(err.message)
        ? 'Email atau password salah.'
        : `Gagal masuk: ${err.message}`;
      btn.disabled = false;
    }
  });

  container.replaceChildren(el('section', { class: 'page' }, [form]));
  email.focus();
}
