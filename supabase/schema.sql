-- Krassi MA-GIS: skema database. Jalankan di Supabase > SQL Editor (sekali).
-- Satuan: OB dalam BCM, batubara dalam ton.

create table if not exists public.kontraktor (
  kode  text primary key,
  nama  text not null,
  aktif boolean not null default true
);

insert into public.kontraktor (kode, nama) values
  ('MKP', 'PT MKP'),
  ('RML', 'PT RML')
on conflict (kode) do nothing;

create table if not exists public.produksi (
  id          bigint generated always as identity primary key,
  tanggal     date not null,
  kontraktor  text not null references public.kontraktor (kode),
  plan_ob     numeric(14,2) not null default 0 check (plan_ob >= 0),
  aktual_ob   numeric(14,2) not null default 0 check (aktual_ob >= 0),
  plan_coal   numeric(14,2) not null default 0 check (plan_coal >= 0),
  aktual_coal numeric(14,2) not null default 0 check (aktual_coal >= 0),
  catatan     text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (tanggal, kontraktor)
);

create index if not exists produksi_tanggal_idx on public.produksi (tanggal);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists produksi_set_updated_at on public.produksi;
create trigger produksi_set_updated_at
before update on public.produksi
for each row execute function public.set_updated_at();

-- Metadata file unggahan (isi file sendiri nanti di Supabase Storage, Tahap 9).
create table if not exists public.uploads (
  id             bigint generated always as identity primary key,
  nama_file      text not null,
  tipe           text not null check (tipe in ('dxf', 'shp', 'kml', 'geojson', 'lainnya')),
  storage_path   text not null unique,
  epsg           integer,
  ukuran_byte    bigint,
  diunggah_oleh  uuid default auth.uid() references auth.users (id) on delete set null,
  created_at     timestamptz not null default now()
);
