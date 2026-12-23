-- =============================================================================
-- SIAP-Padu Misbahunnur — Initial Database Schema Migration
-- Compatible with Supabase Postgres 15+
-- Includes: Enums, Tables, Foreign Keys, Indexes, Triggers, RLS Policies, Storage
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. ENUM TYPES
-- -----------------------------------------------------------------------------
do $$ begin
  create type public.app_role as enum (
    'administrator',
    'guru',
    'bendahara',
    'musyrif',
    'santri',
    'wali'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.status_spp as enum ('Lunas', 'Tunggakan', 'Belum Bayar');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.status_transaksi as enum ('Lunas', 'Verifikasi', 'Tunggakan', 'Belum Dibayar');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.jenis_setoran as enum ('Ziyadah', 'Murajaah');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.status_izin as enum ('Menunggu', 'Disetujui', 'Sedang Keluar', 'Sudah Kembali', 'Ditolak');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.status_ppdb as enum ('Verifikasi', 'Tes Online', 'Diterima', 'Daftar Ulang', 'Ditolak');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.status_presensi as enum ('Hadir', 'Izin', 'Sakit', 'Alpa');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.status_pegawai as enum ('Aktif', 'Cuti', 'Izin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.kategori_pengumuman as enum ('Umum', 'Tahfidz', 'Keuangan', 'Kesantrian', 'Akademik');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.status_pelanggaran as enum ('Dalam Pantauan', 'Proses Pembinaan', 'Selesai Dibina');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.status_konseling as enum ('Terjadwal', 'Terkonfirmasi', 'Selesai', 'Dibatalkan');
exception when duplicate_object then null; end $$;

-- -----------------------------------------------------------------------------
-- 2. UTILITY TRIGGER FUNCTION (updated_at)
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 3. CORE TABLES
-- -----------------------------------------------------------------------------

-- 3.1 Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role public.app_role not null default 'wali',
  phone text,
  nip text,
  nis text,
  avatar_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.2 System Settings (singleton row id = 1)
create table if not exists public.pengaturan_sistem (
  id smallint primary key default 1 check (id = 1),
  nama_lembaga text not null default 'Pesantren Tahfizh Al-Qur''an Misbahunnur',
  motto text not null default 'Membina Generasi Qur''ani, Berilmu dan Berakhlak',
  tahun_ajaran_aktif text not null default '2024/2025 Genap',
  semester_aktif text not null default 'Genap',
  va_prefix text not null default '9001',
  wa_notif_enabled boolean not null default true,
  auto_reminder_enabled boolean not null default true,
  alamat text not null default 'Jl. Pesantren Misbahunnur No. 1, Indonesia',
  telepon text not null default '(021) 8890-1234',
  email_lembaga text not null default 'info@misbahunnur.sch.id',
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.3 Master Reference Tables
create table if not exists public.tahun_ajaran (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  semester text not null check (semester in ('Ganjil', 'Genap')),
  is_active boolean not null default false,
  tanggal_mulai date,
  tanggal_selesai date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (nama, semester)
);

create table if not exists public.jurusan (
  id uuid primary key default gen_random_uuid(),
  kode text not null unique,
  nama text not null,
  jenjang text not null check (jenjang in ('MTs', 'MA', 'Tahfizh')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ruang (
  id uuid primary key default gen_random_uuid(),
  kode text not null unique,
  nama text not null,
  gedung text not null default 'Gedung Utama',
  kapasitas integer not null default 30 check (kapasitas > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.jabatan (
  id uuid primary key default gen_random_uuid(),
  kode text not null unique,
  nama text not null,
  unit text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.pegawai (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles(id) on delete set null,
  nip text not null unique,
  nama text not null,
  jabatan_id uuid references public.jabatan(id) on delete set null,
  jabatan text not null,
  unit text not null,
  no_hp text,
  email text,
  status public.status_pegawai not null default 'Aktif',
  kehadiran_persen numeric(5,2) not null default 100.00 check (kehadiran_persen >= 0 and kehadiran_persen <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.kamar_asrama (
  id uuid primary key default gen_random_uuid(),
  nama text not null unique,
  gedung text not null default 'Asrama Putra',
  kapasitas integer not null default 6 check (kapasitas > 0),
  musyrif_id uuid references public.pegawai(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.kelas (
  id uuid primary key default gen_random_uuid(),
  kode text not null unique,
  nama text not null unique,
  tingkat text not null,
  jurusan_id uuid references public.jurusan(id) on delete set null,
  wali_kelas_id uuid references public.pegawai(id) on delete set null,
  ruang_id uuid references public.ruang(id) on delete set null,
  tahun_ajaran_id uuid references public.tahun_ajaran(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.mapel (
  id uuid primary key default gen_random_uuid(),
  kode text not null unique,
  nama text not null,
  kelompok text not null default 'Kepesantrenan',
  kkm integer not null default 75 check (kkm >= 0 and kkm <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.kitab (
  id uuid primary key default gen_random_uuid(),
  judul text not null unique,
  penulis text,
  bidang text not null,
  tingkat text not null default 'Wustha',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.halaqah (
  id uuid primary key default gen_random_uuid(),
  nama text not null unique,
  program text not null default 'Tahfidz Reguler',
  pembina_id uuid references public.pegawai(id) on delete set null,
  target_juz integer not null default 30 check (target_juz > 0 and target_juz <= 30),
  lokasi text not null default 'Masjid Utama',
  jadwal text not null default '05:30 - 06:45',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.4 Santri
create table if not exists public.santri (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles(id) on delete set null,
  wali_profile_id uuid references public.profiles(id) on delete set null,
  nis text not null unique,
  nama text not null,
  jenis_kelamin text not null default 'L' check (jenis_kelamin in ('L', 'P')),
  kelas_id uuid references public.kelas(id) on delete set null,
  kelas_nama text not null default 'XI IPA 1',
  program text not null default 'Tahfidz Reguler',
  kamar_id uuid references public.kamar_asrama(id) on delete set null,
  kamar_nama text not null default 'Al-Farabi 01',
  halaqah_id uuid references public.halaqah(id) on delete set null,
  wali_nama text not null default 'Wali Santri',
  no_wa_wali text,
  target_juz integer not null default 30 check (target_juz > 0 and target_juz <= 30),
  hafalan_halaman integer not null default 0 check (hafalan_halaman >= 0),
  juz_selesai integer not null default 0 check (juz_selesai >= 0 and juz_selesai <= 30),
  nilai_tahfidz numeric(5,2) not null default 0 check (nilai_tahfidz >= 0 and nilai_tahfidz <= 100),
  kehadiran_persen numeric(5,2) not null default 100 check (kehadiran_persen >= 0 and kehadiran_persen <= 100),
  status_spp public.status_spp not null default 'Lunas',
  status_aktif text not null default 'Aktif' check (status_aktif in ('Aktif', 'Cuti', 'Lulus', 'Mutasi')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.5 Tahfidz Setoran
create table if not exists public.setoran_tahfidz (
  id uuid primary key default gen_random_uuid(),
  santri_id uuid not null references public.santri(id) on delete cascade,
  halaqah_id uuid references public.halaqah(id) on delete set null,
  ustadz_id uuid references public.pegawai(id) on delete set null,
  ustadz_nama text not null default 'Ust. H. Ahmad Syafiq',
  juz_surah text not null,
  jenis public.jenis_setoran not null default 'Ziyadah',
  halaman integer not null default 1 check (halaman > 0 and halaman <= 604),
  predikat text not null default 'Mumtaz (A)',
  nilai integer not null default 95 check (nilai >= 0 and nilai <= 100),
  catatan text,
  tanggal date not null default current_date,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.6 Kesantrian: Izin Keluar, Pelanggaran, Konseling
create table if not exists public.izin_keluar (
  id uuid primary key default gen_random_uuid(),
  santri_id uuid not null references public.santri(id) on delete cascade,
  keperluan text not null,
  jadwal_keluar timestamptz not null default now(),
  jadwal_kembali timestamptz not null,
  waktu_kembali_aktual timestamptz,
  status public.status_izin not null default 'Disetujui',
  catatan text,
  approved_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.pelanggaran (
  id uuid primary key default gen_random_uuid(),
  santri_id uuid not null references public.santri(id) on delete cascade,
  kategori text not null default 'Kedisiplinan',
  deskripsi text not null,
  poin integer not null default 5 check (poin >= 0),
  pembinaan text not null,
  tanggal date not null default current_date,
  status public.status_pelanggaran not null default 'Dalam Pantauan',
  dicatat_oleh uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.konseling (
  id uuid primary key default gen_random_uuid(),
  santri_id uuid references public.santri(id) on delete cascade,
  konselor_id uuid references public.pegawai(id) on delete set null,
  konselor_nama text not null default 'Ust. Abdul Mughni',
  topik text not null,
  catatan text,
  lokasi text not null default 'Ruang BK Asrama',
  jadwal timestamptz not null,
  status public.status_konseling not null default 'Terjadwal',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.7 Keuangan: Transaksi SPP & Infaq
create table if not exists public.transaksi_spp (
  id uuid primary key default gen_random_uuid(),
  no_invoice text not null unique,
  santri_id uuid not null references public.santri(id) on delete cascade,
  jenis_tagihan text not null,
  periode text,
  nominal bigint not null check (nominal > 0),
  jatuh_tempo date,
  tanggal_bayar date,
  tanggal_transfer date,
  bukti_url text,
  catatan text,
  status public.status_transaksi not null default 'Belum Dibayar',
  verified_by uuid references public.profiles(id) on delete set null,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.8 PPDB Online
create table if not exists public.ppdb_applicants (
  id uuid primary key default gen_random_uuid(),
  no_pendaftaran text not null unique,
  nama text not null,
  jenjang text not null,
  asal_sekolah text,
  nama_wali text not null,
  no_wa text not null,
  email text,
  berkas_status text not null default 'Menunggu Berkas',
  berkas_url text,
  jadwal_interview text not null default 'Belum Dijadwalkan',
  catatan_panitia text,
  status public.status_ppdb not null default 'Verifikasi',
  verified_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.9 Akademik: Jadwal, Presensi, Nilai Rapor
create table if not exists public.jadwal_pelajaran (
  id uuid primary key default gen_random_uuid(),
  hari text not null check (hari in ('Senin', 'Selasa', 'Rabu', 'Kamis', 'Jum''at', 'Sabtu', 'Ahad')),
  jam_mulai text not null,
  jam_selesai text not null,
  kelas_id uuid references public.kelas(id) on delete set null,
  kelas_nama text not null,
  mapel_id uuid references public.mapel(id) on delete set null,
  mapel_nama text not null,
  pengajar_id uuid references public.pegawai(id) on delete set null,
  pengajar_nama text not null,
  ruang_id uuid references public.ruang(id) on delete set null,
  ruang_nama text not null,
  status text not null default 'Terjadwal' check (status in ('Selesai', 'Berlangsung', 'Terjadwal')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.presensi_kelas (
  id uuid primary key default gen_random_uuid(),
  santri_id uuid not null references public.santri(id) on delete cascade,
  kelas_id uuid references public.kelas(id) on delete set null,
  tanggal date not null default current_date,
  status public.status_presensi not null default 'Hadir',
  keterangan text,
  recorded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (santri_id, tanggal)
);

create table if not exists public.nilai_rapor (
  id uuid primary key default gen_random_uuid(),
  santri_id uuid not null references public.santri(id) on delete cascade,
  kelas_id uuid references public.kelas(id) on delete set null,
  mapel_id uuid references public.mapel(id) on delete set null,
  mapel_nama text not null,
  tahun_ajaran_id uuid references public.tahun_ajaran(id) on delete set null,
  uts numeric(5,2) not null default 0 check (uts >= 0 and uts <= 100),
  uas numeric(5,2) not null default 0 check (uas >= 0 and uas <= 100),
  akhir numeric(5,2) not null default 0 check (akhir >= 0 and akhir <= 100),
  predikat text not null default 'B',
  catatan text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (santri_id, mapel_nama, tahun_ajaran_id)
);

-- 3.10 Komunikasi & Notifikasi
create table if not exists public.pengumuman (
  id uuid primary key default gen_random_uuid(),
  judul text not null,
  isi text not null,
  kategori public.kategori_pengumuman not null default 'Umum',
  tanggal_terbit date not null default current_date,
  is_published boolean not null default true,
  author_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  target_role public.app_role,
  title text not null,
  detail text not null,
  target_path text,
  is_read boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 4. INDEXES
-- -----------------------------------------------------------------------------
create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_pegawai_unit on public.pegawai(unit);
create index if not exists idx_pegawai_status on public.pegawai(status);
create index if not exists idx_santri_kelas_id on public.santri(kelas_id);
create index if not exists idx_santri_kamar_id on public.santri(kamar_id);
create index if not exists idx_santri_halaqah_id on public.santri(halaqah_id);
create index if not exists idx_santri_wali_profile on public.santri(wali_profile_id);
create index if not exists idx_santri_status_spp on public.santri(status_spp);
create index if not exists idx_santri_nama on public.santri(nama);
create index if not exists idx_setoran_santri on public.setoran_tahfidz(santri_id, tanggal desc);
create index if not exists idx_setoran_tanggal on public.setoran_tahfidz(tanggal desc);
create index if not exists idx_izin_santri on public.izin_keluar(santri_id, status);
create index if not exists idx_izin_status on public.izin_keluar(status);
create index if not exists idx_pelanggaran_santri on public.pelanggaran(santri_id, tanggal desc);
create index if not exists idx_konseling_jadwal on public.konseling(jadwal desc);
create index if not exists idx_transaksi_santri on public.transaksi_spp(santri_id);
create index if not exists idx_transaksi_status on public.transaksi_spp(status);
create index if not exists idx_transaksi_created on public.transaksi_spp(created_at desc);
create index if not exists idx_ppdb_status on public.ppdb_applicants(status);
create index if not exists idx_ppdb_created on public.ppdb_applicants(created_at desc);
create index if not exists idx_jadwal_kelas_hari on public.jadwal_pelajaran(kelas_nama, hari);
create index if not exists idx_presensi_tanggal on public.presensi_kelas(tanggal desc, kelas_id);
create index if not exists idx_nilai_santri on public.nilai_rapor(santri_id);
create index if not exists idx_pengumuman_terbit on public.pengumuman(tanggal_terbit desc);
create index if not exists idx_notifications_user_read on public.notifications(user_id, is_read);
create index if not exists idx_notifications_role on public.notifications(target_role, is_read);

-- -----------------------------------------------------------------------------
-- 5. TRIGGERS (updated_at & domain sync)
-- -----------------------------------------------------------------------------
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'profiles', 'pengaturan_sistem', 'tahun_ajaran', 'jurusan', 'ruang',
    'jabatan', 'pegawai', 'kamar_asrama', 'kelas', 'mapel', 'kitab',
    'halaqah', 'santri', 'setoran_tahfidz', 'izin_keluar', 'pelanggaran',
    'konseling', 'transaksi_spp', 'ppdb_applicants', 'jadwal_pelajaran',
    'presensi_kelas', 'nilai_rapor', 'pengumuman', 'notifications'
  ] loop
    execute format('drop trigger if exists trg_%s_updated_at on public.%I', tbl, tbl);
    execute format(
      'create trigger trg_%s_updated_at before update on public.%I for each row execute function public.set_updated_at()',
      tbl, tbl
    );
  end loop;
end $$;

-- Auto-create profile row when a new auth.users record is created.
-- Role ALWAYS comes from raw_app_meta_data (admin/service_role only), never raw_user_meta_data!
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  assigned_role public.app_role := 'wali';
  meta_role text;
begin
  meta_role := new.raw_app_meta_data ->> 'role';
  if meta_role in ('administrator', 'guru', 'bendahara', 'musyrif', 'santri', 'wali') then
    assigned_role := meta_role::public.app_role;
  end if;

  insert into public.profiles (id, email, full_name, role, phone)
  values (
    new.id,
    coalesce(new.email, new.id::text || '@misbahunnur.sch.id'),
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, 'User'), '@', 1)),
    assigned_role,
    new.raw_user_meta_data ->> 'phone'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Compute akhir & predikat server-side for nilai_rapor
create or replace function public.compute_nilai_rapor()
returns trigger
language plpgsql
as $$
begin
  new.akhir := round((new.uts + new.uas) / 2.0, 2);
  if new.akhir >= 90 then
    new.predikat := 'A';
  elsif new.akhir >= 84 then
    new.predikat := 'A-';
  elsif new.akhir >= 78 then
    new.predikat := 'B+';
  elsif new.akhir >= 72 then
    new.predikat := 'B';
  else
    new.predikat := 'C';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_compute_nilai_rapor on public.nilai_rapor;
create trigger trg_compute_nilai_rapor
  before insert or update on public.nilai_rapor
  for each row execute function public.compute_nilai_rapor();

-- Sync santri.hafalan_halaman & nilai_tahfidz when setoran changes.
-- Hanya Ziyadah yang menambah halaman; Murajaah adalah pengulangan hafalan lama.
create or replace function public.sync_santri_after_setoran()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target_id uuid;
  delta integer := 0;
  avg_nilai numeric(5,2);
begin
  if tg_op = 'INSERT' then
    target_id := new.santri_id;
    delta := case when new.jenis = 'Ziyadah' then new.halaman else 0 end;
  elsif tg_op = 'DELETE' then
    target_id := old.santri_id;
    delta := case when old.jenis = 'Ziyadah' then -old.halaman else 0 end;
  else
    target_id := new.santri_id;
    delta := (case when new.jenis = 'Ziyadah' then new.halaman else 0 end)
           - (case when old.jenis = 'Ziyadah' then old.halaman else 0 end);
  end if;

  select coalesce(round(avg(nilai)::numeric, 2), 0)
    into avg_nilai
    from public.setoran_tahfidz
   where santri_id = target_id;

  update public.santri
     set hafalan_halaman = greatest(0, hafalan_halaman + delta),
         nilai_tahfidz = case when avg_nilai > 0 then avg_nilai else nilai_tahfidz end
   where id = target_id;

  return coalesce(new, old);
end;
$$;

drop trigger if exists trg_sync_santri_after_setoran on public.setoran_tahfidz;
create trigger trg_sync_santri_after_setoran
  after insert or update or delete on public.setoran_tahfidz
  for each row execute function public.sync_santri_after_setoran();

-- Sync santri.status_spp when transaksi_spp changes
create or replace function public.sync_santri_spp_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target_id uuid := coalesce(new.santri_id, old.santri_id);
  has_tunggakan boolean;
  has_unpaid boolean;
begin
  select exists (
    select 1 from public.transaksi_spp where santri_id = target_id and status = 'Tunggakan'
  ) into has_tunggakan;

  select exists (
    select 1 from public.transaksi_spp where santri_id = target_id and status in ('Belum Dibayar', 'Verifikasi')
  ) into has_unpaid;

  update public.santri
     set status_spp = case
       when has_tunggakan then 'Tunggakan'::public.status_spp
       when has_unpaid then 'Belum Bayar'::public.status_spp
       else 'Lunas'::public.status_spp
     end
   where id = target_id;

  return coalesce(new, old);
end;
$$;

drop trigger if exists trg_sync_santri_spp_status on public.transaksi_spp;
create trigger trg_sync_santri_spp_status
  after insert or update or delete on public.transaksi_spp
  for each row execute function public.sync_santri_spp_status();

-- -----------------------------------------------------------------------------
-- 6. RLS HELPER FUNCTIONS
-- -----------------------------------------------------------------------------
create or replace function public.current_user_role()
returns public.app_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid() and is_active = true
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_user_role() = 'administrator', false)
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_user_role() in ('administrator', 'guru', 'bendahara', 'musyrif'), false)
$$;

create or replace function public.is_my_santri(p_santri_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
      from public.santri s
     where s.id = p_santri_id
       and (s.profile_id = auth.uid() or s.wali_profile_id = auth.uid())
  )
$$;

-- -----------------------------------------------------------------------------
-- 7. ENABLE ROW LEVEL SECURITY & POLICIES
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.pengaturan_sistem enable row level security;
alter table public.tahun_ajaran enable row level security;
alter table public.jurusan enable row level security;
alter table public.ruang enable row level security;
alter table public.jabatan enable row level security;
alter table public.pegawai enable row level security;
alter table public.kamar_asrama enable row level security;
alter table public.kelas enable row level security;
alter table public.mapel enable row level security;
alter table public.kitab enable row level security;
alter table public.halaqah enable row level security;
alter table public.santri enable row level security;
alter table public.setoran_tahfidz enable row level security;
alter table public.izin_keluar enable row level security;
alter table public.pelanggaran enable row level security;
alter table public.konseling enable row level security;
alter table public.transaksi_spp enable row level security;
alter table public.ppdb_applicants enable row level security;
alter table public.jadwal_pelajaran enable row level security;
alter table public.presensi_kelas enable row level security;
alter table public.nilai_rapor enable row level security;
alter table public.pengumuman enable row level security;
alter table public.notifications enable row level security;

-- Profiles
drop policy if exists "profiles_select_self_or_staff" on public.profiles;
create policy "profiles_select_self_or_staff" on public.profiles
  for select using (id = auth.uid() or public.is_admin() or public.is_staff());

drop policy if exists "profiles_update_self_safe" on public.profiles;
create policy "profiles_update_self_safe" on public.profiles
  for update using (id = auth.uid() or public.is_admin())
  with check (
    public.is_admin()
    or (
      id = auth.uid()
      and role = (select p.role from public.profiles p where p.id = auth.uid())
      and is_active = (select p.is_active from public.profiles p where p.id = auth.uid())
    )
  );

drop policy if exists "profiles_admin_insert" on public.profiles;
create policy "profiles_admin_insert" on public.profiles
  for insert with check (public.is_admin());

drop policy if exists "profiles_admin_delete" on public.profiles;
create policy "profiles_admin_delete" on public.profiles
  for delete using (public.is_admin());

-- Pengaturan Sistem (authenticated read, admin write)
drop policy if exists "pengaturan_select_auth" on public.pengaturan_sistem;
create policy "pengaturan_select_auth" on public.pengaturan_sistem
  for select using (auth.role() = 'authenticated');

drop policy if exists "pengaturan_admin_all" on public.pengaturan_sistem;
create policy "pengaturan_admin_all" on public.pengaturan_sistem
  for all using (public.is_admin()) with check (public.is_admin());

-- Master reference tables (authenticated read, admin manage)
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'tahun_ajaran', 'jurusan', 'ruang', 'jabatan', 'pegawai',
    'kamar_asrama', 'kelas', 'mapel', 'kitab', 'halaqah'
  ] loop
    execute format('drop policy if exists "%s_select_auth" on public.%I', tbl, tbl);
    execute format(
      'create policy "%s_select_auth" on public.%I for select using (auth.role() = ''authenticated'')',
      tbl, tbl
    );
    execute format('drop policy if exists "%s_admin_write" on public.%I', tbl, tbl);
    execute format(
      'create policy "%s_admin_write" on public.%I for all using (public.is_admin()) with check (public.is_admin())',
      tbl, tbl
    );
  end loop;
end $$;

-- Allow musyrif to manage kamar_asrama
drop policy if exists "kamar_musyrif_write" on public.kamar_asrama;
create policy "kamar_musyrif_write" on public.kamar_asrama
  for all using (public.current_user_role() in ('administrator', 'musyrif'))
  with check (public.current_user_role() in ('administrator', 'musyrif'));

-- Allow guru to manage halaqah
drop policy if exists "halaqah_guru_write" on public.halaqah;
create policy "halaqah_guru_write" on public.halaqah
  for all using (public.current_user_role() in ('administrator', 'guru'))
  with check (public.current_user_role() in ('administrator', 'guru'));

-- Santri
drop policy if exists "santri_select" on public.santri;
create policy "santri_select" on public.santri
  for select using (
    public.is_staff()
    or profile_id = auth.uid()
    or wali_profile_id = auth.uid()
  );

drop policy if exists "santri_admin_write" on public.santri;
create policy "santri_admin_write" on public.santri
  for all using (public.is_admin()) with check (public.is_admin());

-- Setoran Tahfidz
drop policy if exists "setoran_select" on public.setoran_tahfidz;
create policy "setoran_select" on public.setoran_tahfidz
  for select using (public.is_staff() or public.is_my_santri(santri_id));

drop policy if exists "setoran_write" on public.setoran_tahfidz;
create policy "setoran_write" on public.setoran_tahfidz
  for all using (public.current_user_role() in ('administrator', 'guru', 'musyrif'))
  with check (public.current_user_role() in ('administrator', 'guru', 'musyrif'));

-- Izin Keluar
drop policy if exists "izin_select" on public.izin_keluar;
create policy "izin_select" on public.izin_keluar
  for select using (public.is_staff() or public.is_my_santri(santri_id));

drop policy if exists "izin_write" on public.izin_keluar;
create policy "izin_write" on public.izin_keluar
  for all using (public.current_user_role() in ('administrator', 'musyrif'))
  with check (public.current_user_role() in ('administrator', 'musyrif'));

-- Pelanggaran
drop policy if exists "pelanggaran_select" on public.pelanggaran;
create policy "pelanggaran_select" on public.pelanggaran
  for select using (public.is_staff() or public.is_my_santri(santri_id));

drop policy if exists "pelanggaran_write" on public.pelanggaran;
create policy "pelanggaran_write" on public.pelanggaran
  for all using (public.current_user_role() in ('administrator', 'musyrif', 'guru'))
  with check (public.current_user_role() in ('administrator', 'musyrif', 'guru'));

-- Konseling
drop policy if exists "konseling_select" on public.konseling;
create policy "konseling_select" on public.konseling
  for select using (public.is_staff() or (santri_id is not null and public.is_my_santri(santri_id)));

drop policy if exists "konseling_write" on public.konseling;
create policy "konseling_write" on public.konseling
  for all using (public.current_user_role() in ('administrator', 'musyrif', 'guru'))
  with check (public.current_user_role() in ('administrator', 'musyrif', 'guru'));

-- Transaksi SPP
drop policy if exists "transaksi_select" on public.transaksi_spp;
create policy "transaksi_select" on public.transaksi_spp
  for select using (
    public.current_user_role() in ('administrator', 'bendahara')
    or public.is_my_santri(santri_id)
  );

drop policy if exists "transaksi_write" on public.transaksi_spp;
create policy "transaksi_write" on public.transaksi_spp
  for all using (public.current_user_role() in ('administrator', 'bendahara'))
  with check (public.current_user_role() in ('administrator', 'bendahara'));

-- PPDB Applicants (NO anon direct access — public uses /api/ppdb/* server endpoints!)
drop policy if exists "ppdb_staff_select" on public.ppdb_applicants;
create policy "ppdb_staff_select" on public.ppdb_applicants
  for select using (public.current_user_role() in ('administrator', 'bendahara'));

drop policy if exists "ppdb_admin_write" on public.ppdb_applicants;
create policy "ppdb_admin_write" on public.ppdb_applicants
  for all using (public.is_admin()) with check (public.is_admin());

-- Jadwal Pelajaran
drop policy if exists "jadwal_select_auth" on public.jadwal_pelajaran;
create policy "jadwal_select_auth" on public.jadwal_pelajaran
  for select using (auth.role() = 'authenticated');

drop policy if exists "jadwal_write" on public.jadwal_pelajaran;
create policy "jadwal_write" on public.jadwal_pelajaran
  for all using (public.current_user_role() in ('administrator', 'guru'))
  with check (public.current_user_role() in ('administrator', 'guru'));

-- Presensi Kelas
drop policy if exists "presensi_select" on public.presensi_kelas;
create policy "presensi_select" on public.presensi_kelas
  for select using (public.is_staff() or public.is_my_santri(santri_id));

drop policy if exists "presensi_write" on public.presensi_kelas;
create policy "presensi_write" on public.presensi_kelas
  for all using (public.current_user_role() in ('administrator', 'guru'))
  with check (public.current_user_role() in ('administrator', 'guru'));

-- Nilai Rapor
drop policy if exists "nilai_select" on public.nilai_rapor;
create policy "nilai_select" on public.nilai_rapor
  for select using (public.is_staff() or public.is_my_santri(santri_id));

drop policy if exists "nilai_write" on public.nilai_rapor;
create policy "nilai_write" on public.nilai_rapor
  for all using (public.current_user_role() in ('administrator', 'guru'))
  with check (public.current_user_role() in ('administrator', 'guru'));

-- Pengumuman
drop policy if exists "pengumuman_select" on public.pengumuman;
create policy "pengumuman_select" on public.pengumuman
  for select using (is_published = true or public.is_staff());

drop policy if exists "pengumuman_write" on public.pengumuman;
create policy "pengumuman_write" on public.pengumuman
  for all using (public.is_staff()) with check (public.is_staff());

-- Notifications
drop policy if exists "notifications_select" on public.notifications;
create policy "notifications_select" on public.notifications
  for select using (
    user_id = auth.uid()
    or target_role = public.current_user_role()
    or public.is_admin()
  );

drop policy if exists "notifications_update" on public.notifications;
create policy "notifications_update" on public.notifications
  for update using (
    user_id = auth.uid()
    or target_role = public.current_user_role()
    or public.is_admin()
  );

drop policy if exists "notifications_insert_staff" on public.notifications;
create policy "notifications_insert_staff" on public.notifications
  for insert with check (public.is_staff());

-- -----------------------------------------------------------------------------
-- 7b. DATA API GRANTS
-- Project Supabase baru tidak lagi otomatis membuka tabel public ke Data API.
-- Baris yang boleh diakses tetap dibatasi oleh policy RLS di atas.
-- Role anon sengaja tidak diberi akses (PPDB publik lewat /api/ppdb/*).
-- -----------------------------------------------------------------------------
grant usage on schema public to authenticated, service_role;
grant select, insert, update, delete on all tables in schema public
  to authenticated, service_role;

-- -----------------------------------------------------------------------------
-- 8. STORAGE BUCKETS & POLICIES (Private buckets for sensitive documents)
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('bukti-pembayaran', 'bukti-pembayaran', false, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
  ('berkas-ppdb', 'berkas-ppdb', false, 10485760, array['image/jpeg', 'image/png', 'application/pdf'])
on conflict (id) do nothing;

drop policy if exists "bukti_upload_auth" on storage.objects;
create policy "bukti_upload_auth" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'bukti-pembayaran' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "bukti_read_owner_or_finance" on storage.objects;
create policy "bukti_read_owner_or_finance" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'bukti-pembayaran'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.current_user_role() in ('administrator', 'bendahara')
    )
  );

drop policy if exists "ppdb_files_admin_read" on storage.objects;
create policy "ppdb_files_admin_read" on storage.objects
  for select to authenticated
  using (bucket_id = 'berkas-ppdb' and public.is_admin());
