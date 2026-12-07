-- Krassi MA-GIS: aturan akses (Row Level Security). Jalankan SETELAH schema.sql.
--
-- Data plan produksi bersifat internal. Karena situs di Vercel bisa dibuka siapa pun
-- yang tahu alamatnya dan kunci anon terlihat di browser, akses diberikan hanya untuk
-- pengguna yang LOGIN (role "authenticated").
--
-- PENTING di dashboard Supabase:
--   Authentication > Providers > Email: matikan "Allow new users to sign up",
--   lalu buat akun rekan kerja secara manual (Authentication > Users > Add user).
--   Jika pendaftaran dibiarkan terbuka, siapa pun bisa membuat akun dan lolos aturan ini.

alter table public.kontraktor enable row level security;
alter table public.produksi   enable row level security;
alter table public.uploads    enable row level security;

-- kontraktor: baca saja
drop policy if exists kontraktor_select on public.kontraktor;
create policy kontraktor_select on public.kontraktor
  for select to authenticated using (true);

-- produksi: baca dan ubah untuk pengguna login
drop policy if exists produksi_select on public.produksi;
create policy produksi_select on public.produksi
  for select to authenticated using (true);

drop policy if exists produksi_insert on public.produksi;
create policy produksi_insert on public.produksi
  for insert to authenticated with check (true);

drop policy if exists produksi_update on public.produksi;
create policy produksi_update on public.produksi
  for update to authenticated using (true) with check (true);

drop policy if exists produksi_delete on public.produksi;
create policy produksi_delete on public.produksi
  for delete to authenticated using (true);

-- uploads: semua pengguna login boleh melihat; hanya pengunggah yang boleh menambah/menghapus
drop policy if exists uploads_select on public.uploads;
create policy uploads_select on public.uploads
  for select to authenticated using (true);

drop policy if exists uploads_insert on public.uploads;
create policy uploads_insert on public.uploads
  for insert to authenticated with check (diunggah_oleh = auth.uid());

drop policy if exists uploads_delete on public.uploads;
create policy uploads_delete on public.uploads
  for delete to authenticated using (diunggah_oleh = auth.uid());
