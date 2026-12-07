# Krassi MA-GIS (Mandiri Artificial GIS)

Tahap 1-3: fondasi, navigasi + Beranda, koneksi Supabase.

## Menjalankan di laptop
```
npm install
npm install @supabase/supabase-js
npm install -D vite
copy .env.example .env      (lalu isi nilai Supabase di .env)
npm run dev
```

## Supabase
1. Buat project di supabase.com.
2. SQL Editor: jalankan `supabase/schema.sql`, lalu `supabase/policies.sql`.
3. Authentication > Providers > Email: matikan pendaftaran bebas, buat akun pengguna manual.
4. Salin Project URL dan kunci anon ke `.env` (lokal) dan ke Environment Variables di Vercel.

## Deploy
Push ke GitHub, import repo di Vercel (preset Vite terdeteksi otomatis).
Folder `src/tabs/MIP-data` harus ditulis dengan huruf besar/kecil persis sama di semua tempat.
