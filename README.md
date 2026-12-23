# SIAP-Padu Misbahunnur

Sistem Informasi Akademik & Pesantren Terpadu (**SIAP-Padu**) untuk Pesantren Tahfizh Al-Qur'an Misbahunnur — dibangun dengan **Vite + React 19 + TypeScript + Tailwind CSS v4**, **React Router**, **Supabase (PostgreSQL, Auth, RLS, Storage)**, dan **Vercel Serverless API (`api/`)**.

---

## Arsitektur & Fitur Utama

- **Database Relasional (PostgreSQL / Supabase)**:
  - 24 tabel ternormalisasi (`profiles`, `pengaturan_sistem`, `tahun_ajaran`, `jurusan`, `ruang`, `jabatan`, `pegawai`, `kamar_asrama`, `kelas`, `mapel`, `kitab`, `halaqah`, `santri`, `setoran_tahfidz`, `izin_keluar`, `pelanggaran`, `konseling`, `transaksi_spp`, `ppdb_applicants`, `jadwal_pelajaran`, `presensi_kelas`, `nilai_rapor`, `pengumuman`, `notifications`).
  - Enum types, foreign keys, indeks utama, trigger `updated_at`, serta trigger otomatis untuk:
    - Pembuatan profil aman dari `auth.users` (`raw_app_meta_data.role`).
    - Sinkronisasi total halaman & rata-rata nilai tahfidz santri.
    - Kalkulasi otomatis `akhir` & `predikat` nilai rapor.
    - Rekalkulasi otomatis `status_spp` santri saat transaksi berubah.
- **Keamanan, Autentikasi & RBAC**:
  - Supabase Auth (email/password, reset password, session JWT persisten).
  - Row Level Security (RLS) pada seluruh 24 tabel + 2 private Storage bucket (`bukti-pembayaran`, `berkas-ppdb`).
  - Route guards (`ProtectedRoute`) di frontend + verifikasi JWT & role di setiap endpoint serverless (`api/_lib/auth.ts`).
  - 6 peran pengguna: `administrator`, `guru`, `bendahara`, `musyrif`, `santri`, `wali`.
- **Vercel Serverless Functions (`api/`)**:
  - `GET /api/health` — status server & konfigurasi env.
  - `POST /api/ppdb/register` — pendaftaran PPDB publik (tervalidasi Zod, tanpa ekspos akses `anon` langsung ke tabel).
  - `GET /api/ppdb/status?no=...` — cek status seleksi PPDB publik (hanya field non-sensitif).
  - `POST /api/keuangan/konfirmasi-wali` — unggah/konfirmasi pembayaran SPP milik anak wali yang login.
  - `POST /api/keuangan/verifikasi` — persetujuan/penolakan bukti transfer oleh `administrator`/`bendahara`.
  - `GET/POST /api/admin/users` & `PATCH/DELETE /api/admin/users/[id]` — manajemen akun & role (`administrator`).
  - `GET /api/laporan/ringkasan` — agregasi KPI dashboard real-time.

---

## Matriks Hak Akses (RBAC)

| Role | Dashboard Utama | Hak Akses Utama |
|---|---|---|
| `administrator` | `/admin` | Akses penuh seluruh modul, Master Data, SDM, PPDB, User/RBAC & Pengaturan |
| `guru` | `/guru` | Akademik (jadwal, presensi, nilai), Tahfidz (setoran, halaqah), Pengumuman & Laporan |
| `bendahara` | `/keuangan` | Tagihan SPP, verifikasi bukti transfer, laporan keuangan, analitik & PPDB (read) |
| `musyrif` | `/kesantrian` | Kamar asrama, perizinan keluar, pelanggaran/pembinaan, konseling & setoran tahfidz |
| `santri` | `/santri` | Portal pribadi (jadwal kelas, hafalan, nilai rapor & riwayat SPP sendiri) |
| `wali` | `/wali` | Pantau hafalan/nilai anak, pengumuman, unggah bukti transfer & riwayat SPP |

---

## Setup Lokal

### 1. Install Dependencies
```bash
npm install
```
*(Di Windows PowerShell jika `npm.ps1` diblokir ExecutionPolicy, gunakan `npm.cmd install`.)*

### 2. Konfigurasi Supabase
1. Buat project baru di [Supabase Dashboard](https://supabase.com/dashboard).
2. Buka **SQL Editor**, lalu jalankan file berikut secara berurutan:
   - [`supabase/migrations/20250101000000_init_schema.sql`](supabase/migrations/20250101000000_init_schema.sql)
   - [`supabase/seed.sql`](supabase/seed.sql)
3. Pastikan bucket Storage **`bukti-pembayaran`** dan **`berkas-ppdb`** sudah terbuat (otomatis dibuat oleh script migration).

### 3. Variabel Lingkungan
Salin `.env.example` menjadi `.env.local`, lalu isi nilai dari **Supabase → Project Settings → API**:

```env
VITE_SUPABASE_URL="https://YOUR_PROJECT_REF.supabase.co"
VITE_SUPABASE_ANON_KEY="YOUR_SUPABASE_ANON_KEY"
VITE_APP_URL="http://localhost:3000"

SUPABASE_URL="https://YOUR_PROJECT_REF.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="YOUR_SUPABASE_SERVICE_ROLE_KEY"

SEED_DEFAULT_PASSWORD="GantiPasswordAman2025!"
```

### 4. Buat Akun Demo Awal (Opsional)
Setelah `.env.local` terisi dan migration/seed SQL dijalankan:
```bash
npm run seed:users
```
Script `scripts/seed-auth-users.mjs` akan membuat 6 akun demo (password sesuai `SEED_DEFAULT_PASSWORD` di `.env.local`) dan menautkan `profile_id` / `wali_profile_id`:
- `admin@misbahunnur.sch.id` (`administrator`)
- `guru@misbahunnur.sch.id` (`guru`)
- `bendahara@misbahunnur.sch.id` (`bendahara`)
- `musyrif@misbahunnur.sch.id` (`musyrif`)
- `santri@misbahunnur.sch.id` (`santri`)
- `wali@misbahunnur.sch.id` (`wali`)

### 5. Jalankan Aplikasi
- Frontend saja: `npm run dev` (berjalan di `http://localhost:3000`)
- Frontend + Serverless API `/api/*` secara lokal (direkomendasikan):
  ```bash
  npx vercel dev
  ```

---

## Verifikasi Kualitas

```bash
npm run typecheck   # Cek TypeScript frontend (src/) & serverless API (api/)
npm run lint        # Alias typecheck
npm run build       # Build produksi Vite ke dist/
```

---

## Deploy ke Vercel

1. Push repository ke GitHub (`Habibakbar01/pesantren`).
2. Buka [Vercel Dashboard](https://vercel.com/new) → Import repository.
3. Konfigurasi otomatis akan terbaca dari [`vercel.json`](vercel.json) (`framework: vite`, `buildCommand: npm run build`, `outputDirectory: dist`, SPA rewrite kecuali `/api/*`).
4. Tambahkan **Environment Variables** di Vercel Project Settings (Production & Preview):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_APP_URL` *(URL domain Vercel Anda)*
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY` *(Rahasia — jangan diberi prefix `VITE_`!)*
5. Klik **Deploy**.
6. Di **Supabase → Authentication → URL Configuration**, tambahkan URL Vercel Anda ke **Site URL** dan **Redirect URLs** (`https://domain-anda.vercel.app/login`).

---

## Hal yang Perlu Diverifikasi Manual Sebelum Produksi

- Ganti password seluruh akun demo dan nonaktifkan/hapus akun yang tidak dipakai.
- Uji kebijakan RLS dari masing-masing role (pastikan `wali`/`santri` hanya melihat data anaknya sendiri).
- Atur backup otomatis di Supabase Dashboard.
- Integrasi WhatsApp gateway & Payment Gateway (Midtrans/Xendit/VA Bank) saat ini bersifat pencatatan manual + unggah bukti transfer ke Supabase Storage.
- Data pada `src/data/initialData.ts` lama sudah dipindahkan ke `supabase/seed.sql` dan tidak lagi digunakan runtime.
