import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isConfigured = Boolean(url && key && !url.includes('ISI-'));

// Hanya kunci anon/publishable yang boleh ada di sini. Keamanan data diatur oleh
// aturan RLS di supabase/policies.sql, bukan oleh kerahasiaan kunci ini.
export const supabase = isConfigured ? createClient(url, key) : null;

export async function checkConnection() {
  if (!isConfigured) {
    return { state: 'belum-diatur', message: 'Supabase belum diatur (isi file .env atau environment variable di Vercel).' };
  }
  try {
    // Tabel ada + terhubung: tidak error (hasil boleh kosong karena RLS meminta login).
    const { error } = await supabase.from('kontraktor').select('kode').limit(1);
    // 42501 = akses ditolak: server menjawab, hanya saja belum login. Itu memang yang diinginkan.
    if (error && error.code !== '42501') {
      return { state: 'gagal', message: `Supabase terhubung, tetapi: ${error.message}` };
    }
    return { state: 'terhubung', message: 'Supabase terhubung.' };
  } catch (err) {
    return { state: 'gagal', message: `Supabase tidak dapat dihubungi: ${err.message}` };
  }
}

// ---- Login (dipakai mulai Tahap 4) ----
export async function getSession() {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export async function signIn(email, password) {
  if (!supabase) throw new Error('Supabase belum diatur.');
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data.session;
}

export async function signOut() {
  if (supabase) await supabase.auth.signOut();
}
