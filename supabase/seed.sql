-- =============================================================================
-- SIAP-Padu Misbahunnur — Rich Realistic Pesantren Seed Data (Idempotent)
-- Jalankan SETELAH supabase/migrations/20250101000000_init_schema.sql
--
-- Ringkasan isi data demo:
--   - 4 Tahun Ajaran, 6 Jurusan, 10 Ruang, 8 Jabatan
--   - 12 Pegawai / Ustadz / Musyrif / Bendahara / Staf
--   - 8 Kamar Asrama, 8 Kelas, 12 Mata Pelajaran, 8 Kitab, 5 Halaqah
--   - 24 Santri (Putra & Putri, MTs & MA, beragam progres hafalan & SPP)
--   - 28 Setoran Tahfidz (Ziyadah & Murajaah)
--   - 9 Perizinan Keluar Asrama (lintas status)
--   - 7 Catatan Pelanggaran & Pembinaan
--   - 6 Jadwal Konseling Santri
--   - 28 Transaksi SPP & Infaq (Lunas, Verifikasi, Tunggakan, Belum Dibayar)
--   - 12 Pendaftar PPDB (Verifikasi, Tes Online, Diterima, Daftar Ulang)
--   - 14 Jadwal Pelajaran (Senin s/d Jum'at)
--   - Presensi Hari Ini untuk seluruh 24 santri
--   - 20 Nilai Rapor (otomatis dihitung akhir & predikat oleh trigger)
--   - 8 Pengumuman Resmi & 8 Notifikasi per Role
-- =============================================================================

-- 1. System Settings
insert into public.pengaturan_sistem (
  id, nama_lembaga, motto, tahun_ajaran_aktif, semester_aktif, va_prefix,
  wa_notif_enabled, auto_reminder_enabled, alamat, telepon, email_lembaga
) values (
  1,
  'Pesantren Tahfizh Al-Qur''an Misbahunnur',
  'Membina Generasi Qur''ani, Berilmu dan Berakhlak',
  '2024/2025 Genap',
  'Genap',
  '9001',
  true,
  true,
  'Jl. Pesantren Misbahunnur No. 1, Cimande, Bogor, Jawa Barat 16730',
  '(0251) 8890-1234',
  'info@misbahunnur.sch.id'
) on conflict (id) do nothing;

-- 2. Tahun Ajaran (4)
insert into public.tahun_ajaran (nama, semester, is_active, tanggal_mulai, tanggal_selesai) values
  ('2023/2024', 'Genap', false, '2024-01-08', '2024-06-21'),
  ('2024/2025', 'Ganjil', false, '2024-07-15', '2024-12-20'),
  ('2024/2025', 'Genap', true, '2025-01-06', '2025-06-20'),
  ('2025/2026', 'Ganjil', false, '2025-07-14', '2025-12-19')
on conflict (nama, semester) do nothing;

-- 3. Jurusan (6)
insert into public.jurusan (kode, nama, jenjang) values
  ('THZ-REG', 'Tahfidz Reguler', 'MA'),
  ('THZ-PTR', 'Tahfidz Putri', 'MA'),
  ('MA-IPA', 'MA IPA Tahfizh', 'MA'),
  ('MA-AG', 'MA Keagamaan (PK)', 'MA'),
  ('MTS-REG', 'MTs Tahfizh Reguler', 'MTs'),
  ('MTS-PTR', 'MTs Tahfizh Putri', 'MTs')
on conflict (kode) do nothing;

-- 4. Ruang (10)
insert into public.ruang (kode, nama, gedung, kapasitas) values
  ('R-IS01', 'R. Ibnu Sina 01', 'Gedung Akademik Putra', 32),
  ('R-IS02', 'R. Ibnu Sina 02', 'Gedung Akademik Putra', 32),
  ('R-IS03', 'R. Ibnu Sina 03', 'Gedung Akademik Putra', 30),
  ('R-AB01', 'R. Al-Biruni 01', 'Gedung Akademik Putra', 30),
  ('R-AB02', 'R. Al-Biruni 02', 'Gedung Akademik Putra', 30),
  ('R-KH01', 'R. Khadijah 01', 'Gedung Akademik Putri', 28),
  ('R-KH02', 'R. Khadijah 02', 'Gedung Akademik Putri', 28),
  ('LAB-KM', 'Lab Komputer & CBT', 'Gedung Teknologi', 36),
  ('MSJ-UT', 'Masjid Utama', 'Kompleks Masjid', 450),
  ('AUL-UT', 'Aula Utama', 'Gedung Serbaguna', 250)
on conflict (kode) do nothing;

-- 5. Jabatan (8)
insert into public.jabatan (kode, nama, unit) values
  ('PIMP', 'Mudir / Pimpinan Pesantren', 'Pimpinan'),
  ('KOOR-THZ', 'Koordinator Tahfidz', 'Tahfidz'),
  ('PEMB-HLQ', 'Pembina Halaqah Tahfidz', 'Tahfidz'),
  ('GURU-AKD', 'Guru Mata Pelajaran', 'Akademik MA'),
  ('GURU-MTS', 'Guru Mata Pelajaran MTs', 'Akademik MTs'),
  ('MUSYRIF', 'Musyrif / Musyrifah Asrama', 'Kesantrian'),
  ('BENDAHARA', 'Bendahara Yayasan', 'Keuangan'),
  ('TU-STAF', 'Administrator Sistem & TU', 'Administrasi')
on conflict (kode) do nothing;

-- 6. Pegawai / Ustadz / Staf (12)
insert into public.pegawai (nip, nama, jabatan, unit, no_hp, email, status, kehadiran_persen) values
  ('19790105000', 'KH. Dr. Abdullah Mansyur, M.A.', 'Mudir / Pimpinan Pesantren', 'Pimpinan', '0811-1000-0001', 'mudir@misbahunnur.sch.id', 'Aktif', 100.0),
  ('19840512001', 'Ust. H. Ahmad Syafiq, Lc.', 'Guru & Koordinator Tahfidz', 'Tahfidz', '0812-1000-0001', 'guru@misbahunnur.sch.id', 'Aktif', 99.0),
  ('19881104004', 'Bpk. Ridwan Hakim, M.Pd.', 'Guru Matematika Wajib', 'Akademik MA', '0812-1000-0002', 'ridwan.hakim@misbahunnur.sch.id', 'Aktif', 97.5),
  ('19900215007', 'Ust. Abdul Mughni', 'Musyrif Asrama Al-Farabi', 'Kesantrian', '0812-1000-0003', 'musyrif@misbahunnur.sch.id', 'Aktif', 98.2),
  ('19920720011', 'Ibu Siti Rahmawati, S.E.', 'Bendahara Yayasan', 'Keuangan', '0812-1000-0004', 'bendahara@misbahunnur.sch.id', 'Aktif', 100.0),
  ('19890309014', 'Ust. Sulaiman Al-Hafizh', 'Pembina Halaqah Tahfidz', 'Tahfidz', '0812-1000-0005', 'sulaiman@misbahunnur.sch.id', 'Aktif', 96.4),
  ('19910818018', 'Ustadzah Fatimah Az-Zahra, S.Ag.', 'Musyrifah Asrama Khadijah', 'Kesantrian', '0812-1000-0006', 'fatimah@misbahunnur.sch.id', 'Aktif', 98.8),
  ('19870622021', 'Bpk. Hendra Gunawan, S.Kom.', 'Administrator Sistem & TU', 'Administrasi', '0812-1000-0007', 'admin@misbahunnur.sch.id', 'Aktif', 99.2),
  ('19940111025', 'Ust. Muhammad Yusuf, M.Ag.', 'Guru Bahasa Arab & Nahwu', 'Akademik MA', '0812-1000-0008', 'yusuf@misbahunnur.sch.id', 'Aktif', 95.5),
  ('19930419029', 'Ustadzah Nurul Hidayah, Lc.', 'Pembina Halaqah Putri', 'Tahfidz', '0812-1000-0009', 'nurul@misbahunnur.sch.id', 'Aktif', 97.8),
  ('19860927033', 'Ibu Dewi Kurniawati, S.Pd.', 'Guru Bahasa Inggris & IPA', 'Akademik MTs', '0812-1000-0010', 'dewi@misbahunnur.sch.id', 'Aktif', 96.0),
  ('19950208037', 'Ust. Fauzan Al-Bantani', 'Musyrif Asrama Al-Ghazali', 'Kesantrian', '0812-1000-0011', 'fauzan.musyrif@misbahunnur.sch.id', 'Cuti', 93.5)
on conflict (nip) do nothing;

-- 7. Kamar Asrama (8)
insert into public.kamar_asrama (nama, gedung, kapasitas, musyrif_id)
select v.nama, v.gedung, v.kapasitas, p.id
from (values
  ('Al-Farabi 01', 'Asrama Putra', 6, '19900215007'),
  ('Al-Farabi 02', 'Asrama Putra', 6, '19900215007'),
  ('Al-Farabi 04', 'Asrama Putra', 6, '19900215007'),
  ('Al-Ghazali 01', 'Asrama Putra', 6, '19950208037'),
  ('Al-Ghazali 02', 'Asrama Putra', 6, '19950208037'),
  ('Khadijah 01', 'Asrama Putri', 6, '19910818018'),
  ('Khadijah 03', 'Asrama Putri', 6, '19910818018'),
  ('Aisyah 01', 'Asrama Putri', 6, '19910818018')
) as v(nama, gedung, kapasitas, nip)
left join public.pegawai p on p.nip = v.nip
on conflict (nama) do nothing;

-- 8. Kelas (8)
insert into public.kelas (kode, nama, tingkat, jurusan_id, wali_kelas_id, ruang_id, tahun_ajaran_id)
select v.kode, v.nama, v.tingkat, j.id, p.id, r.id, ta.id
from (values
  ('VII-A', 'VII A MTs', 'VII', 'MTS-REG', '19860927033', 'R-AB01'),
  ('VIII-A', 'VIII A MTs', 'VIII', 'MTS-PTR', '19910818018', 'R-KH01'),
  ('IX-A', 'IX A MTs', 'IX', 'MTS-REG', '19940111025', 'R-AB02'),
  ('X-IPA-1', 'X IPA 1', 'X', 'MA-IPA', '19940111025', 'R-IS03'),
  ('X-IPA-2', 'X IPA 2', 'X', 'MA-IPA', '19890309014', 'R-IS02'),
  ('XI-IPA-1', 'XI IPA 1', 'XI', 'THZ-REG', '19840512001', 'R-IS01'),
  ('XI-IPA-2', 'XI IPA 2', 'XI', 'THZ-REG', '19881104004', 'R-AB02'),
  ('XII-IPA-1', 'XII IPA 1', 'XII', 'THZ-REG', '19840512001', 'R-KH02')
) as v(kode, nama, tingkat, jkode, nip, rkode)
left join public.jurusan j on j.kode = v.jkode
left join public.pegawai p on p.nip = v.nip
left join public.ruang r on r.kode = v.rkode
left join public.tahun_ajaran ta on ta.nama = '2024/2025' and ta.semester = 'Genap'
on conflict (kode) do nothing;

-- 9. Mata Pelajaran (12)
insert into public.mapel (kode, nama, kelompok, kkm) values
  ('THZ-01', 'Tahfidz Al-Qur''an', 'Tahfidz', 80),
  ('TJW-01', 'Tajwid & Tahsin', 'Tahfidz', 78),
  ('TFS-01', 'Tafsir Al-Qur''an', 'Kepesantrenan', 78),
  ('HDT-01', 'Hadits & Musthalah', 'Kepesantrenan', 75),
  ('FQH-01', 'Fiqih Muamalah', 'Kepesantrenan', 75),
  ('AQD-01', 'Aqidah Akhlak', 'Kepesantrenan', 78),
  ('ARB-01', 'Bahasa Arab & Nahwu Shorof', 'Kepesantrenan', 75),
  ('ULQ-01', 'Ulumul Qur''an', 'Kepesantrenan', 75),
  ('MTK-01', 'Matematika Wajib', 'Umum', 75),
  ('IND-01', 'Bahasa Indonesia', 'Umum', 75),
  ('ING-01', 'Bahasa Inggris', 'Umum', 75),
  ('FIS-01', 'Fisika Terapan', 'Umum', 75)
on conflict (kode) do nothing;

-- 10. Kitab (8)
insert into public.kitab (judul, penulis, bidang, tingkat) values
  ('Tafsir Al-Jalalain', 'Imam Al-Mahalli & As-Suyuthi', 'Tafsir', 'Ulya'),
  ('Fathul Qarib', 'Ibnu Qasim Al-Ghazi', 'Fiqih', 'Wustha'),
  ('Al-Jurumiyah', 'Ibnu Ajurrum', 'Nahwu', 'Ula'),
  ('Alfiyah Ibnu Malik', 'Imam Ibnu Malik', 'Nahwu', 'Ulya'),
  ('Riyadhus Shalihin', 'Imam An-Nawawi', 'Hadits', 'Wustha'),
  ('Arba''in Nawawiyah', 'Imam An-Nawawi', 'Hadits', 'Ula'),
  ('Tuhfatul Athfal', 'Syaikh Sulaiman Al-Jamzuri', 'Tajwid', 'Ula'),
  ('Al-Jazariyah', 'Imam Ibnul Jazari', 'Tajwid', 'Wustha')
on conflict (judul) do nothing;

-- 11. Halaqah (5)
insert into public.halaqah (nama, program, pembina_id, target_juz, lokasi, jadwal)
select v.nama, v.program, p.id, v.target_juz, v.lokasi, v.jadwal
from (values
  ('Halaqah Al-Fatih', 'Tahfidz Reguler', '19840512001', 30, 'Masjid Utama (Sayap Timur)', '05:30 – 06:45'),
  ('Halaqah Al-Mulk', 'Tahfidz Reguler', '19890309014', 25, 'Serambi Masjid', '05:30 – 06:45'),
  ('Halaqah An-Naba', 'MTs Tahfizh Reguler', '19940111025', 15, 'Masjid Utama (Sayap Barat)', '05:30 – 06:45'),
  ('Halaqah Khadijah', 'Tahfidz Putri', '19910818018', 30, 'Mushalla Putri Lt. 1', '05:30 – 06:45'),
  ('Halaqah Maryam', 'MTs Tahfizh Putri', '19930419029', 20, 'Mushalla Putri Lt. 2', '05:30 – 06:45')
) as v(nama, program, nip, target_juz, lokasi, jadwal)
left join public.pegawai p on p.nip = v.nip
on conflict (nama) do nothing;

-- 12. Santri (24 santri realistis — nilai hafalan awal sengaja diset agar setelah trigger setoran tetap <= 604)
insert into public.santri (
  nis, nama, jenis_kelamin, kelas_id, kelas_nama, program, kamar_id, kamar_nama,
  halaqah_id, wali_nama, no_wa_wali, target_juz, hafalan_halaman, juz_selesai,
  nilai_tahfidz, kehadiran_persen, status_spp
)
select
  v.nis, v.nama, v.jk, k.id, v.kelas_nama, v.program, km.id, v.kamar_nama,
  h.id, v.wali_nama, v.no_wa, v.target_juz, v.hafalan, v.juz, v.nilai, v.hadir, v.spp::public.status_spp
from (values
  ('202501001', 'Ahmad Fauzan', 'L', 'XI IPA 1', 'Tahfidz Reguler', 'Al-Farabi 02', 'Halaqah Al-Fatih', 'H. Hendra Wijaya', '0812-8801-1001', 30, 579, 29, 97.8, 98.5, 'Lunas'),
  ('202501002', 'Muhammad Zaki', 'L', 'XI IPA 2', 'Tahfidz Reguler', 'Al-Farabi 04', 'Halaqah Al-Mulk', 'Bpk. Ridwan Hakim', '0812-8801-1002', 30, 507, 25, 95.6, 96.2, 'Lunas'),
  ('202501003', 'Aisyah Humaira', 'P', 'X IPA 1', 'Tahfidz Putri', 'Khadijah 03', 'Halaqah Khadijah', 'Ibu Siti Aminah', '0812-8801-1003', 30, 481, 24, 94.2, 97.0, 'Belum Bayar'),
  ('202501004', 'Raihan Aditya', 'L', 'X IPA 2', 'Tahfidz Reguler', 'Al-Ghazali 02', 'Halaqah Al-Mulk', 'Bpk. Aditya Nugroho', '0812-8801-1004', 30, 448, 22, 93.1, 94.0, 'Tunggakan'),
  ('202501005', 'Fatih Ahmad', 'L', 'XI IPA 1', 'Tahfidz Reguler', 'Al-Farabi 01', 'Halaqah Al-Fatih', 'H. Ahmad Dahlan', '0812-8801-1005', 30, 433, 21, 92.8, 96.8, 'Lunas'),
  ('202501006', 'Salma Khairunnisa', 'P', 'XI IPA 1', 'Tahfidz Putri', 'Aisyah 01', 'Halaqah Khadijah', 'Bpk. Yusuf Mansyur', '0812-8801-1006', 30, 405, 20, 91.5, 97.5, 'Lunas'),
  ('202501007', 'Bilal Al-Ghifari', 'L', 'X IPA 1', 'Tahfidz Reguler', 'Al-Farabi 01', 'Halaqah Al-Mulk', 'Bpk. Agus Salim', '0812-8801-1007', 30, 316, 16, 90.4, 95.0, 'Lunas'),
  ('202501008', 'Zahra Maulida', 'P', 'X IPA 1', 'Tahfidz Putri', 'Khadijah 03', 'Halaqah Khadijah', 'Ibu Ratna Sari', '0812-8801-1008', 30, 356, 18, 93.0, 98.0, 'Lunas'),
  ('202501009', 'Fadlan Pratama', 'L', 'XI IPA 2', 'Tahfidz Reguler', 'Al-Ghazali 02', 'Halaqah Al-Mulk', 'Bpk. Dedi Kurniawan', '0812-8801-1009', 30, 286, 14, 88.5, 92.5, 'Tunggakan'),
  ('202501010', 'Maryam Salsabila', 'P', 'XII IPA 1', 'Tahfidz Putri', 'Aisyah 01', 'Halaqah Khadijah', 'H. Hasanuddin', '0812-8801-1010', 30, 594, 30, 98.5, 99.0, 'Lunas'),
  ('202501011', 'Umar Faruq', 'L', 'XII IPA 1', 'Tahfidz Reguler', 'Al-Farabi 02', 'Halaqah Al-Fatih', 'Bpk. Wahyu Hidayat', '0812-8801-1011', 30, 560, 28, 96.4, 97.8, 'Lunas'),
  ('202501012', 'Hafizh Al-Kautsar', 'L', 'XI IPA 1', 'Tahfidz Reguler', 'Al-Farabi 04', 'Halaqah Al-Fatih', 'Bpk. Rahman Hakim', '0812-8801-1012', 30, 470, 23, 94.0, 96.0, 'Lunas'),
  ('202501013', 'Nadia Azzahra', 'P', 'XII IPA 1', 'Tahfidz Putri', 'Khadijah 01', 'Halaqah Khadijah', 'H. Hendra Wijaya', '0812-8801-1001', 30, 540, 27, 96.2, 98.2, 'Lunas'),
  ('202501014', 'Rasyid Ramadhan', 'L', 'IX A MTs', 'MTs Tahfizh Reguler', 'Al-Ghazali 01', 'Halaqah An-Naba', 'Bpk. Eko Prasetyo', '0812-8801-1014', 15, 290, 14, 92.1, 95.4, 'Lunas'),
  ('202501015', 'Khansa Qonita', 'P', 'VIII A MTs', 'MTs Tahfizh Putri', 'Khadijah 01', 'Halaqah Maryam', 'Ibu Lina Marlina', '0812-8801-1015', 20, 240, 12, 91.8, 96.5, 'Belum Bayar'),
  ('202501016', 'Zaidan Al-Ayyubi', 'L', 'VII A MTs', 'MTs Tahfizh Reguler', 'Al-Ghazali 01', 'Halaqah An-Naba', 'Bpk. Joko Susilo', '0812-8801-1016', 15, 118, 6, 89.2, 94.8, 'Lunas'),
  ('202501017', 'Saffiyah Ramadhani', 'P', 'VIII A MTs', 'MTs Tahfizh Putri', 'Khadijah 03', 'Halaqah Maryam', 'Ibu Rina Wati', '0812-8801-1017', 20, 210, 10, 90.5, 97.2, 'Lunas'),
  ('202501018', 'Luqmanul Hakim', 'L', 'IX A MTs', 'MTs Tahfizh Reguler', 'Al-Farabi 01', 'Halaqah An-Naba', 'Bpk. Surya Dharma', '0812-8801-1018', 15, 260, 13, 93.4, 95.9, 'Tunggakan'),
  ('202501019', 'Hanifa Yasmin', 'P', 'XI IPA 2', 'Tahfidz Putri', 'Aisyah 01', 'Halaqah Khadijah', 'Ibu Maya Sari', '0812-8801-1019', 30, 390, 19, 92.6, 97.1, 'Lunas'),
  ('202501020', 'Tariq Ziyad', 'L', 'X IPA 2', 'Tahfidz Reguler', 'Al-Farabi 04', 'Halaqah Al-Mulk', 'Bpk. Bambang Sutrisno', '0812-8801-1020', 30, 300, 15, 89.8, 93.2, 'Lunas'),
  ('202501021', 'Kamilah Nuraini', 'P', 'X IPA 1', 'Tahfidz Putri', 'Khadijah 01', 'Halaqah Maryam', 'H. Syarif Hidayat', '0812-8801-1021', 30, 340, 17, 94.5, 98.4, 'Lunas'),
  ('202501022', 'Ibrahim Khalil', 'L', 'VII A MTs', 'MTs Tahfizh Reguler', 'Al-Ghazali 02', 'Halaqah An-Naba', 'Bpk. Anton Wijaya', '0812-8801-1022', 15, 96, 5, 87.9, 94.5, 'Belum Bayar'),
  ('202501023', 'Asma Bintari', 'P', 'XII IPA 1', 'Tahfidz Putri', 'Aisyah 01', 'Halaqah Khadijah', 'Ibu Nurjanah', '0812-8801-1023', 30, 520, 26, 95.3, 98.7, 'Lunas'),
  ('202501024', 'Sulthan Al-Fikri', 'L', 'IX A MTs', 'MTs Tahfizh Reguler', 'Al-Ghazali 01', 'Halaqah An-Naba', 'Bpk. Arif Budiman', '0812-8801-1024', 15, 224, 11, 90.0, 95.1, 'Lunas')
) as v(nis, nama, jk, kelas_nama, program, kamar_nama, halaqah_nama, wali_nama, no_wa, target_juz, hafalan, juz, nilai, hadir, spp)
left join public.kelas k on k.nama = v.kelas_nama
left join public.kamar_asrama km on km.nama = v.kamar_nama
left join public.halaqah h on h.nama = v.halaqah_nama
on conflict (nis) do nothing;

-- 13. Setoran Tahfidz (28 setoran realistis)
insert into public.setoran_tahfidz (santri_id, halaqah_id, ustadz_id, ustadz_nama, juz_surah, jenis, halaman, predikat, nilai, tanggal)
select s.id, s.halaqah_id, p.id, coalesce(p.nama, 'Ust. H. Ahmad Syafiq, Lc.'), v.juz_surah, v.jenis::public.jenis_setoran, v.halaman, v.predikat, v.nilai, v.tanggal::date
from (values
  ('202501001', '19840512001', 'Juz 29 — QS. Al-Mulk (1–30)', 'Ziyadah', 3, 'Mumtaz (A)', 98, '2025-05-22'),
  ('202501001', '19840512001', 'Juz 28 — QS. Al-Mujadilah', 'Murajaah', 4, 'Mumtaz (A)', 95, '2025-05-20'),
  ('202501001', '19840512001', 'Juz 29 — QS. Al-Qalam (1–52)', 'Ziyadah', 3, 'Mumtaz (A)', 97, '2025-05-17'),
  ('202501002', '19890309014', 'Juz 25 — QS. Al-Jatsiyah', 'Ziyadah', 2, 'Jayyid Jiddan (B+)', 92, '2025-05-22'),
  ('202501002', '19890309014', 'Juz 24 — QS. Fushshilat', 'Murajaah', 3, 'Mumtaz (A)', 95, '2025-05-19'),
  ('202501003', '19910818018', 'Juz 24 — QS. Az-Zumar', 'Ziyadah', 2, 'Mumtaz (A)', 96, '2025-05-22'),
  ('202501003', '19910818018', 'Juz 23 — QS. Yasin', 'Murajaah', 3, 'Mumtaz (A)', 94, '2025-05-18'),
  ('202501004', '19890309014', 'Juz 22 — QS. Saba''', 'Ziyadah', 2, 'Jayyid Jiddan (B+)', 91, '2025-05-21'),
  ('202501004', '19890309014', 'Juz 21 — QS. Al-Ankabut', 'Murajaah', 2, 'Jayyid Jiddan (B+)', 90, '2025-05-18'),
  ('202501005', '19840512001', 'Juz 21 — QS. Luqman', 'Murajaah', 5, 'Mumtaz (A)', 94, '2025-05-21'),
  ('202501006', '19910818018', 'Juz 20 — QS. An-Naml', 'Murajaah', 3, 'Jayyid Jiddan (B+)', 91, '2025-05-21'),
  ('202501006', '19910818018', 'Juz 20 — QS. Al-Qashash', 'Ziyadah', 2, 'Mumtaz (A)', 95, '2025-05-19'),
  ('202501007', '19890309014', 'Juz 16 — QS. Al-Kahfi', 'Ziyadah', 2, 'Jayyid Jiddan (B+)', 90, '2025-05-22'),
  ('202501007', '19890309014', 'Juz 15 — QS. Al-Isra''', 'Murajaah', 2, 'Jayyid (B)', 87, '2025-05-19'),
  ('202501008', '19910818018', 'Juz 18 — QS. Al-Mu''minun', 'Ziyadah', 2, 'Mumtaz (A)', 95, '2025-05-22'),
  ('202501008', '19910818018', 'Juz 17 — QS. Al-Anbiya''', 'Murajaah', 2, 'Jayyid Jiddan (B+)', 92, '2025-05-20'),
  ('202501009', '19890309014', 'Juz 14 — QS. Al-Hijr', 'Ziyadah', 2, 'Jayyid (B)', 86, '2025-05-21'),
  ('202501009', '19890309014', 'Juz 13 — QS. Yusuf', 'Murajaah', 2, 'Jayyid (B)', 88, '2025-05-17'),
  ('202501010', '19910818018', 'Juz 30 — QS. An-Naba'' s/d Al-Mutaffifin', 'Murajaah', 4, 'Mumtaz (A)', 99, '2025-05-22'),
  ('202501010', '19910818018', 'Juz 1 — QS. Al-Baqarah (1–40)', 'Murajaah', 2, 'Mumtaz (A)', 98, '2025-05-20'),
  ('202501011', '19840512001', 'Juz 28 — QS. Al-Hasyr', 'Ziyadah', 3, 'Mumtaz (A)', 96, '2025-05-22'),
  ('202501012', '19840512001', 'Juz 23 — QS. Ash-Shaffat', 'Ziyadah', 3, 'Mumtaz (A)', 95, '2025-05-21'),
  ('202501013', '19910818018', 'Juz 27 — QS. Adz-Dzariyat', 'Ziyadah', 3, 'Mumtaz (A)', 97, '2025-05-22'),
  ('202501014', '19940111025', 'Juz 14 — QS. An-Nahl', 'Ziyadah', 2, 'Jayyid Jiddan (B+)', 92, '2025-05-22'),
  ('202501015', '19930419029', 'Juz 12 — QS. Hud', 'Murajaah', 2, 'Jayyid Jiddan (B+)', 91, '2025-05-21'),
  ('202501016', '19940111025', 'Juz 6 — QS. An-Nisa''', 'Ziyadah', 2, 'Jayyid (B)', 89, '2025-05-20'),
  ('202501021', '19930419029', 'Juz 17 — QS. Al-Hajj', 'Ziyadah', 3, 'Mumtaz (A)', 95, '2025-05-22'),
  ('202501023', '19910818018', 'Juz 26 — QS. Al-Ahqaf', 'Murajaah', 3, 'Mumtaz (A)', 96, '2025-05-21')
) as v(nis, nip, juz_surah, jenis, halaman, predikat, nilai, tanggal)
join public.santri s on s.nis = v.nis
left join public.pegawai p on p.nip = v.nip
where not exists (select 1 from public.setoran_tahfidz limit 1);

-- 14. Izin Keluar Asrama (9)
insert into public.izin_keluar (santri_id, keperluan, jadwal_kembali, status, catatan)
select s.id, v.keperluan, v.kembali::timestamptz, v.status::public.status_izin, v.catatan
from (values
  ('202501002', 'Kontrol kesehatan rutin ke klinik', '2025-05-23 16:00+07', 'Sedang Keluar', 'Didampingi musyrif'),
  ('202501004', 'Izin menghadiri acara keluarga (wali menjemput)', '2025-05-25 17:00+07', 'Disetujui', 'Surat izin sudah ditandatangani'),
  ('202501005', 'Pengurusan KTP / administrasi kependudukan', '2025-05-22 17:00+07', 'Sudah Kembali', 'Tepat waktu'),
  ('202501009', 'Pemeriksaan mata & pembuatan kacamata', '2025-05-24 15:30+07', 'Sedang Keluar', 'Diantar orang tua'),
  ('202501012', 'Membeli kebutuhan kitab & alat tulis', '2025-05-21 16:30+07', 'Sudah Kembali', 'Tepat waktu'),
  ('202501015', 'Izin menjenguk nenek sakit', '2025-05-26 17:00+07', 'Menunggu', 'Menunggu konfirmasi telepon wali'),
  ('202501018', 'Mengikuti lomba MTQ tingkat kabupaten', '2025-05-25 18:00+07', 'Disetujui', 'Membawa surat tugas pesantren'),
  ('202501020', 'Kontrol gigi di puskesmas', '2025-05-20 14:00+07', 'Sudah Kembali', 'Selesai'),
  ('202501022', 'Pulang mendadak (keperluan pribadi)', '2025-05-23 18:00+07', 'Ditolak', 'Jadwal bertepatan dengan evaluasi tahfidz')
) as v(nis, keperluan, kembali, status, catatan)
join public.santri s on s.nis = v.nis
where not exists (select 1 from public.izin_keluar limit 1);

-- 15. Pelanggaran & Pembinaan (7)
insert into public.pelanggaran (santri_id, kategori, deskripsi, poin, pembinaan, tanggal, status)
select s.id, v.kategori, v.deskripsi, v.poin, v.pembinaan, v.tanggal::date, v.status::public.status_pelanggaran
from (values
  ('202501004', 'Kedisiplinan', 'Terlambat shalat Subuh berjamaah', 10, 'Murajaah 1 Juz bersama Musyrif', '2025-05-20', 'Selesai Dibina'),
  ('202501009', 'Kebersihan', 'Kebersihan kamar Al-Ghazali 02 kurang terjaga', 5, 'Piket kebersihan serambi asrama', '2025-05-22', 'Dalam Pantauan'),
  ('202501016', 'Ketertiban', 'Berbicara saat halaqah tahfidz berlangsung', 5, 'Istighfar & membaca ulang 1 halaman', '2025-05-19', 'Selesai Dibina'),
  ('202501018', 'Kehadiran', 'Terlambat kembali dari izin keluar 45 menit', 15, 'Konseling kedisiplinan & tugas murajaah', '2025-05-18', 'Proses Pembinaan'),
  ('202501020', 'Seragam', 'Tidak memakai peci saat kegiatan malam', 5, 'Teguran lisan & pembinaan adab', '2025-05-17', 'Selesai Dibina'),
  ('202501022', 'Kebersihan', 'Menyimpan makanan di lemari hingga bau', 5, 'Merapikan lemari & kerja bakti', '2025-05-22', 'Dalam Pantauan'),
  ('202501007', 'Kedisiplinan', 'Tidur melewati jadwal bangun qiyamul lail', 10, 'Pendampingan musyrif asrama', '2025-05-16', 'Selesai Dibina')
) as v(nis, kategori, deskripsi, poin, pembinaan, tanggal, status)
join public.santri s on s.nis = v.nis
where not exists (select 1 from public.pelanggaran limit 1);

-- 16. Konseling Santri (6)
insert into public.konseling (santri_id, konselor_id, konselor_nama, topik, lokasi, jadwal, status)
select s.id, p.id, p.nama, v.topik, v.lokasi, v.jadwal::timestamptz, v.status::public.status_konseling
from (values
  ('202501007', '19900215007', 'Pendampingan adaptasi santri baru', 'Ruang BK Asrama', '2025-05-24 16:00+07', 'Terjadwal'),
  ('202501001', '19840512001', 'Konsultasi persiapan tasmi'' khatam 30 Juz', 'Masjid Utama', '2025-05-25 08:30+07', 'Terkonfirmasi'),
  ('202501010', '19910818018', 'Persiapan beasiswa kuliah luar negeri (Timur Tengah)', 'Ruang Pimpinan', '2025-05-26 10:00+07', 'Terjadwal'),
  ('202501018', '19900215007', 'Manajemen waktu halaqah & akademik', 'Ruang BK Asrama', '2025-05-22 15:30+07', 'Selesai'),
  ('202501015', '19930419029', 'Motivasi murajaah menjelang UAS', 'Mushalla Putri', '2025-05-24 13:30+07', 'Terkonfirmasi'),
  ('202501009', '19900215007', 'Evaluasi kedisiplinan kamar & istirahat', 'Ruang Musyrif', '2025-05-21 20:00+07', 'Selesai')
) as v(nis, nip, topik, lokasi, jadwal, status)
join public.santri s on s.nis = v.nis
left join public.pegawai p on p.nip = v.nip
where not exists (select 1 from public.konseling limit 1);

-- 17. Transaksi SPP & Infaq (28 transaksi realistis lintas status)
insert into public.transaksi_spp (no_invoice, santri_id, jenis_tagihan, periode, nominal, jatuh_tempo, tanggal_bayar, tanggal_transfer, catatan, status)
select v.inv, s.id, v.jenis, v.periode, v.nominal, v.jt::date, v.tb::date, v.tt::date, v.catatan, v.status::public.status_transaksi
from (values
  ('INV-2025-0601', '202501001', 'Tagihan SPP Bulan Juni 2025', 'Juni 2025', 1500000, '2025-06-10', null, null, null, 'Belum Dibayar'),
  ('INV-2025-0512', '202501001', 'SPP Bulanan (Mei 2025)', 'Mei 2025', 1500000, '2025-05-10', '2025-05-05', '2025-05-05', 'Transfer VA BSI', 'Lunas'),
  ('INV-2025-0408', '202501001', 'SPP Bulanan (April 2025)', 'April 2025', 1500000, '2025-04-10', '2025-04-04', '2025-04-04', 'Transfer VA BSI', 'Lunas'),
  ('INV-2025-0513', '202501003', 'SPP & Infaq Pembangunan', 'Mei 2025', 1850000, '2025-05-10', null, '2025-05-23', 'Bukti transfer diunggah wali', 'Verifikasi'),
  ('INV-2025-0514', '202501004', 'SPP Bulanan (Mei 2025)', 'Mei 2025', 1500000, '2025-05-10', null, null, 'Pengingat WA terkirim', 'Tunggakan'),
  ('INV-2025-0515', '202501009', 'SPP Bulanan (Mei 2025)', 'Mei 2025', 1500000, '2025-05-10', null, null, 'Menunggu pelunasan', 'Tunggakan'),
  ('INV-2025-0516', '202501002', 'SPP Bulanan (Mei 2025)', 'Mei 2025', 1500000, '2025-05-10', '2025-05-03', '2025-05-03', 'Lunas via VA', 'Lunas'),
  ('INV-2025-0517', '202501005', 'SPP Bulanan (Mei 2025)', 'Mei 2025', 1500000, '2025-05-10', '2025-05-06', '2025-05-06', 'Lunas via VA', 'Lunas'),
  ('INV-2025-0518', '202501006', 'SPP Bulanan (Mei 2025)', 'Mei 2025', 1500000, '2025-05-10', '2025-05-07', '2025-05-07', 'Lunas via VA', 'Lunas'),
  ('INV-2025-0519', '202501007', 'SPP Bulanan (Mei 2025)', 'Mei 2025', 1500000, '2025-05-10', '2025-05-02', '2025-05-02', 'Lunas via VA', 'Lunas'),
  ('INV-2025-0520', '202501008', 'SPP Bulanan (Mei 2025)', 'Mei 2025', 1500000, '2025-05-10', '2025-05-08', '2025-05-08', 'Lunas via VA', 'Lunas'),
  ('INV-2025-0521', '202501010', 'SPP Bulanan (Mei 2025)', 'Mei 2025', 1500000, '2025-05-10', '2025-05-01', '2025-05-01', 'Beasiswa sebagian / lunas', 'Lunas'),
  ('INV-2025-0522', '202501011', 'SPP Bulanan (Mei 2025)', 'Mei 2025', 1500000, '2025-05-10', '2025-05-09', '2025-05-09', 'Lunas via transfer', 'Lunas'),
  ('INV-2025-0523', '202501012', 'SPP Bulanan (Mei 2025)', 'Mei 2025', 1500000, '2025-05-10', '2025-05-04', '2025-05-04', 'Lunas via VA', 'Lunas'),
  ('INV-2025-0524', '202501013', 'SPP Bulanan (Mei 2025)', 'Mei 2025', 1500000, '2025-05-10', '2025-05-05', '2025-05-05', 'Transfer satu paket kakak-adik', 'Lunas'),
  ('INV-2025-0525', '202501014', 'SPP Bulanan (Mei 2025)', 'Mei 2025', 1350000, '2025-05-10', '2025-05-07', '2025-05-07', 'Tarif MTs', 'Lunas'),
  ('INV-2025-0526', '202501015', 'SPP Bulanan (Mei 2025)', 'Mei 2025', 1350000, '2025-05-10', null, '2025-05-22', 'Menunggu cek mutasi', 'Verifikasi'),
  ('INV-2025-0527', '202501016', 'SPP Bulanan (Mei 2025)', 'Mei 2025', 1350000, '2025-05-10', '2025-05-06', '2025-05-06', 'Lunas via VA', 'Lunas'),
  ('INV-2025-0528', '202501017', 'SPP Bulanan (Mei 2025)', 'Mei 2025', 1350000, '2025-05-10', '2025-05-03', '2025-05-03', 'Lunas via VA', 'Lunas'),
  ('INV-2025-0529', '202501018', 'SPP Bulanan (Mei 2025)', 'Mei 2025', 1350000, '2025-05-10', null, null, 'Menunggu pembayaran wali', 'Tunggakan'),
  ('INV-2025-0530', '202501019', 'SPP Bulanan (Mei 2025)', 'Mei 2025', 1500000, '2025-05-10', '2025-05-09', '2025-05-09', 'Lunas via VA', 'Lunas'),
  ('INV-2025-0531', '202501020', 'SPP Bulanan (Mei 2025)', 'Mei 2025', 1500000, '2025-05-10', '2025-05-10', '2025-05-10', 'Lunas via VA', 'Lunas'),
  ('INV-2025-0532', '202501021', 'SPP & Infaq Kegiatan Tahfidz', 'Mei 2025', 1750000, '2025-05-10', '2025-05-04', '2025-05-04', 'Lunas via VA', 'Lunas'),
  ('INV-2025-0533', '202501022', 'SPP Bulanan (Mei 2025)', 'Mei 2025', 1350000, '2025-05-10', null, null, 'Belum dibayar', 'Belum Dibayar'),
  ('INV-2025-0534', '202501023', 'SPP Bulanan (Mei 2025)', 'Mei 2025', 1500000, '2025-05-10', '2025-05-02', '2025-05-02', 'Lunas via VA', 'Lunas'),
  ('INV-2025-0535', '202501024', 'SPP Bulanan (Mei 2025)', 'Mei 2025', 1350000, '2025-05-10', '2025-05-08', '2025-05-08', 'Lunas via VA', 'Lunas'),
  ('INV-2025-0602', '202501013', 'Tagihan SPP Bulan Juni 2025', 'Juni 2025', 1500000, '2025-06-10', null, null, null, 'Belum Dibayar'),
  ('INV-2025-0536', '202501010', 'Infaq Wakaf Perluasan Masjid', 'Mei 2025', 500000, '2025-05-20', '2025-05-12', '2025-05-12', 'Jazakumullah khairan', 'Lunas')
) as v(inv, nis, jenis, periode, nominal, jt, tb, tt, catatan, status)
join public.santri s on s.nis = v.nis
on conflict (no_invoice) do nothing;

-- 18. PPDB Applicants (12 pendaftar lintas semua status)
insert into public.ppdb_applicants (no_pendaftaran, nama, jenjang, asal_sekolah, nama_wali, no_wa, email, berkas_status, jadwal_interview, status) values
  ('PPDB-2025-0142', 'Muhammad Rayyan Al-Fatih', 'MA Tahfizh Reguler', 'MTs Al-Ikhlas Bogor', 'Bpk. Farhan Maulana', '0812-8890-1122', 'farhan@contoh.id', 'Lengkap (4/4)', '24 Mei 2025, 09:00', 'Diterima'),
  ('PPDB-2025-0143', 'Nabila Azzahra Putri', 'MTs Tahfizh Putri', 'SDIT Nurul Fikri', 'Ibu Dewi Sartika', '0813-4411-9021', 'dewi.s@contoh.id', 'Lengkap (4/4)', '25 Mei 2025, 10:30', 'Tes Online'),
  ('PPDB-2025-0144', 'Zaidan Hakim Pratama', 'MA IPA Tahfizh', 'SMPN 2 Depok', 'Bpk. Hendri Pratama', '0857-2231-8899', null, 'Menunggu Akta', 'Belum Dijadwalkan', 'Verifikasi'),
  ('PPDB-2025-0145', 'Siti Aisyah Rahmawati', 'MTs Tahfizh Putri', 'SDN Cimahi 1', 'H. Rahmat Hidayat', '0811-7765-4321', 'rahmat@contoh.id', 'Lengkap (4/4)', '23 Mei 2025, 13:00', 'Daftar Ulang'),
  ('PPDB-2025-0146', 'Fathan Mubina', 'MTs Tahfizh Reguler', 'SDIT Al-Azhar', 'Bpk. Kemal Pasha', '0812-3344-5566', null, 'Lengkap (4/4)', '24 Mei 2025, 10:30', 'Diterima'),
  ('PPDB-2025-0147', 'Azka Naila Syakira', 'MA Tahfizh Reguler', 'MTsN 1 Bandung', 'Ibu Laila Sari', '0813-7788-9900', null, 'Lengkap (4/4)', '25 Mei 2025, 13:00', 'Daftar Ulang'),
  ('PPDB-2025-0148', 'Daffa Al-Hafizh', 'MA IPA Tahfizh', 'SMPIT Insan Cendekia', 'Bpk. Rudi Hartono', '0856-1122-3344', null, 'Menunggu Rapor', 'Belum Dijadwalkan', 'Verifikasi'),
  ('PPDB-2025-0149', 'Yasmin Khairani', 'MTs Tahfizh Putri', 'MI Darussalam', 'Ibu Sri Rahayu', '0812-9988-7766', null, 'Lengkap (4/4)', '26 Mei 2025, 09:00', 'Tes Online'),
  ('PPDB-2025-0150', 'Azzam Abdurrahman', 'MTs Tahfizh Reguler', 'SDN Sukamaju 2', 'Bpk. Gunawan', '0815-6677-8899', null, 'Lengkap (4/4)', '27 Mei 2025, 09:30', 'Diterima'),
  ('PPDB-2025-0151', 'Hilya Safira', 'MTs Tahfizh Putri', 'SDIT Ummul Quro', 'Ibu Wulan Dari', '0818-4455-6677', null, 'Menunggu KK', 'Belum Dijadwalkan', 'Verifikasi'),
  ('PPDB-2025-0152', 'Rafka Dzaki', 'MA Tahfizh Reguler', 'SMPN 1 Ciawi', 'Bpk. Hasan Basri', '0821-2233-4455', null, 'Lengkap (4/4)', '28 Mei 2025, 10:00', 'Tes Online'),
  ('PPDB-2025-0153', 'Rania Salwa', 'MTs Tahfizh Putri', 'SDIT As-Syifa', 'Bpk. Yusuf Karim', '0811-2244-6688', null, 'Lengkap (4/4)', '23 Mei 2025, 15:00', 'Daftar Ulang')
on conflict (no_pendaftaran) do nothing;

-- 19. Jadwal Pelajaran (14 sesi)
insert into public.jadwal_pelajaran (hari, jam_mulai, jam_selesai, kelas_id, kelas_nama, mapel_id, mapel_nama, pengajar_id, pengajar_nama, ruang_id, ruang_nama, status)
select v.hari, v.jm, v.js, k.id, v.kelas_nama, m.id, v.mapel_nama, p.id, p.nama, r.id, r.nama, v.status
from (values
  ('Senin', '05:30', '06:45', 'XI IPA 1', 'THZ-01', 'Halaqah Tahfidz Pagi', '19840512001', 'MSJ-UT', 'Selesai'),
  ('Senin', '07:30', '09:00', 'XI IPA 1', 'ARB-01', 'Bahasa Arab & Nahwu Shorof', '19940111025', 'R-IS01', 'Selesai'),
  ('Senin', '09:15', '10:45', 'X IPA 1', 'TJW-01', 'Tajwid & Tahsin', '19890309014', 'R-IS03', 'Selesai'),
  ('Selasa', '07:30', '09:00', 'XI IPA 1', 'FIS-01', 'Fisika Terapan', '19881104004', 'R-IS01', 'Selesai'),
  ('Selasa', '09:15', '10:45', 'XII IPA 1', 'HDT-01', 'Hadits & Musthalah', '19840512001', 'R-KH02', 'Selesai'),
  ('Rabu', '07:30', '09:00', 'XI IPA 2', 'ING-01', 'Bahasa Inggris', '19860927033', 'R-AB02', 'Selesai'),
  ('Rabu', '09:15', '10:45', 'IX A MTs', 'AQD-01', 'Aqidah Akhlak', '19900215007', 'R-AB02', 'Selesai'),
  ('Kamis', '07:30', '09:00', 'VIII A MTs', 'IND-01', 'Bahasa Indonesia', '19860927033', 'R-KH01', 'Selesai'),
  ('Jum''at', '05:30', '06:45', 'XI IPA 1', 'THZ-01', 'Halaqah Tahfidz Pagi', '19840512001', 'MSJ-UT', 'Selesai'),
  ('Jum''at', '07:30', '09:00', 'XI IPA 1', 'TFS-01', 'Tafsir Al-Qur''an (Jalalain)', '19840512001', 'R-KH02', 'Berlangsung'),
  ('Jum''at', '09:15', '10:45', 'XI IPA 1', 'MTK-01', 'Matematika Wajib', '19881104004', 'R-IS01', 'Terjadwal'),
  ('Jum''at', '13:30', '15:00', 'XI IPA 1', 'FQH-01', 'Fiqih Muamalah (Fathul Qarib)', '19900215007', 'AUL-UT', 'Terjadwal'),
  ('Jum''at', '07:30', '09:00', 'XI IPA 2', 'ARB-01', 'Bahasa Arab & Nahwu Shorof', '19890309014', 'R-AB02', 'Berlangsung'),
  ('Jum''at', '13:30', '15:00', 'X IPA 1', 'ULQ-01', 'Ulumul Qur''an', '19840512001', 'R-IS03', 'Terjadwal')
) as v(hari, jm, js, kelas_nama, mkode, mapel_nama, nip, rkode, status)
left join public.kelas k on k.nama = v.kelas_nama
left join public.mapel m on m.kode = v.mkode
left join public.pegawai p on p.nip = v.nip
left join public.ruang r on r.kode = v.rkode
where not exists (select 1 from public.jadwal_pelajaran limit 1);

-- 20. Presensi Kelas (hari ini untuk semua 24 santri)
insert into public.presensi_kelas (santri_id, kelas_id, tanggal, status)
select s.id, s.kelas_id, current_date, v.status::public.status_presensi
from (values
  ('202501001', 'Hadir'), ('202501002', 'Izin'),  ('202501003', 'Hadir'), ('202501004', 'Hadir'),
  ('202501005', 'Hadir'), ('202501006', 'Hadir'), ('202501007', 'Hadir'), ('202501008', 'Sakit'),
  ('202501009', 'Izin'),  ('202501010', 'Hadir'), ('202501011', 'Hadir'), ('202501012', 'Hadir'),
  ('202501013', 'Hadir'), ('202501014', 'Hadir'), ('202501015', 'Hadir'), ('202501016', 'Hadir'),
  ('202501017', 'Hadir'), ('202501018', 'Hadir'), ('202501019', 'Hadir'), ('202501020', 'Hadir'),
  ('202501021', 'Hadir'), ('202501022', 'Alpa'),  ('202501023', 'Hadir'), ('202501024', 'Hadir')
) as v(nis, status)
join public.santri s on s.nis = v.nis
on conflict (santri_id, tanggal) do nothing;

-- 21. Nilai Rapor (20 nilai — trigger otomatis hitung akhir & predikat)
insert into public.nilai_rapor (santri_id, kelas_id, mapel_id, mapel_nama, tahun_ajaran_id, uts, uas)
select s.id, s.kelas_id, m.id, v.mapel_nama, ta.id, v.uts, v.uas
from (values
  ('202501001', 'TFS-01', 'Tafsir Al-Qur''an', 94, 96),
  ('202501001', 'MTK-01', 'Matematika Wajib', 88, 90),
  ('202501001', 'FQH-01', 'Fiqih Muamalah', 91, 93),
  ('202501001', 'ARB-01', 'Bahasa Arab & Nahwu Shorof', 92, 95),
  ('202501002', 'ARB-01', 'Bahasa Arab & Nahwu Shorof', 89, 94),
  ('202501002', 'MTK-01', 'Matematika Wajib', 86, 88),
  ('202501003', 'TFS-01', 'Tafsir Al-Qur''an', 90, 92),
  ('202501004', 'ULQ-01', 'Ulumul Qur''an', 85, 89),
  ('202501005', 'TFS-01', 'Tafsir Al-Qur''an', 90, 92),
  ('202501006', 'TFS-01', 'Tafsir Al-Qur''an', 87, 91),
  ('202501007', 'TJW-01', 'Tajwid & Tahsin', 84, 88),
  ('202501008', 'ING-01', 'Bahasa Inggris', 91, 93),
  ('202501009', 'MTK-01', 'Matematika Wajib', 78, 82),
  ('202501010', 'TFS-01', 'Tafsir Al-Qur''an', 97, 98),
  ('202501010', 'HDT-01', 'Hadits & Musthalah', 95, 96),
  ('202501011', 'FIS-01', 'Fisika Terapan', 89, 92),
  ('202501012', 'FQH-01', 'Fiqih Muamalah', 88, 90),
  ('202501013', 'ARB-01', 'Bahasa Arab & Nahwu Shorof', 93, 95),
  ('202501014', 'AQD-01', 'Aqidah Akhlak', 90, 91),
  ('202501016', 'IND-01', 'Bahasa Indonesia', 84, 86)
) as v(nis, mkode, mapel_nama, uts, uas)
join public.santri s on s.nis = v.nis
left join public.mapel m on m.kode = v.mkode
left join public.tahun_ajaran ta on ta.nama = '2024/2025' and ta.semester = 'Genap'
on conflict (santri_id, mapel_nama, tahun_ajaran_id) do nothing;

-- 22. Pengumuman (8)
insert into public.pengumuman (judul, isi, kategori, tanggal_terbit, is_published)
select * from (values
  ('Jadwal Ujian Akhir Semester Genap 2024/2025', 'Ujian dilaksanakan pada 2 – 10 Juni 2025. Pastikan seluruh santri mempersiapkan kitab dan kehadiran.', 'Umum'::public.kategori_pengumuman, '2025-05-22'::date, true),
  ('Tasmi'' Akbar Khatam 30 Juz Angkatan IV', 'InsyaAllah dilaksanakan Sabtu, 31 Mei 2025 pukul 08:00 WIB di Masjid Utama Misbahunnur. Wali santri diundang hadir.', 'Tahfidz'::public.kategori_pengumuman, '2025-05-21'::date, true),
  ('Pembayaran SPP Bulan Juni 2025', 'SPP bulan Juni 2025 dapat dibayarkan mulai 25 Mei – 10 Juni 2025 melalui Virtual Account masing-masing santri.', 'Keuangan'::public.kategori_pengumuman, '2025-05-20'::date, true),
  ('Libur Idul Adha 1446 H & Ketentuan Kepulangan', 'Kegiatan pesantren libur pada 6 – 8 Juni 2025. Penjemputan santri dimulai Kamis sore pukul 16:00 WIB.', 'Kesantrian'::public.kategori_pengumuman, '2025-05-19'::date, true),
  ('Batas Finalisasi Input Nilai UAS Guru', 'Seluruh dewan asatidzah mohon menyelesaikan input nilai UTS & UAS paling lambat 13 Juni 2025.', 'Akademik'::public.kategori_pengumuman, '2025-05-18'::date, true),
  ('Pendaftaran PPDB Gelombang II Segera Ditutup', 'Kuota tersisa 18 kursi untuk MTs dan MA Tahfizh. Informasi lengkap dapat diakses melalui portal PPDB Online.', 'Umum'::public.kategori_pengumuman, '2025-05-16'::date, true),
  ('Pemeriksaan Kesehatan Berkala Santri', 'Tim medis pesantren mengadakan pemeriksaan gigi & mata rutin bagi santri kelas VII–IX di Aula Utama.', 'Kesantrian'::public.kategori_pengumuman, '2025-05-14'::date, true),
  ('Laporan Wakaf Perluasan Masjid Utama', 'Alhamdulillah realisasi pembangunan sayap timur masjid mencapai 78%. Jazakumullah khairan atas dukungan para wali.', 'Keuangan'::public.kategori_pengumuman, '2025-05-12'::date, true)
) as v(judul, isi, kategori, tanggal_terbit, is_published)
where not exists (select 1 from public.pengumuman limit 1);

-- 23. Notifications (8 role-targeted alerts)
insert into public.notifications (target_role, title, detail, target_path)
select * from (values
  ('bendahara'::public.app_role, 'Konfirmasi Transfer SPP Masuk', 'Aisyah Humaira (INV-2025-0513) menunggu verifikasi Rp 1.850.000.', '/keuangan/konfirmasi'),
  ('bendahara'::public.app_role, 'Bukti Transfer Baru (MTs)', 'Khansa Qonita (INV-2025-0526) mengunggah bukti transfer Rp 1.350.000.', '/keuangan/konfirmasi'),
  ('administrator'::public.app_role, 'Pendaftar Baru PPDB Gelombang II', 'Zaidan Hakim Pratama mendaftar ke MA IPA Tahfizh.', '/ppdb/verifikasi'),
  ('administrator'::public.app_role, '3 Berkas PPDB Perlu Verifikasi', 'Cek kelengkapan akta, KK, dan rapor calon santri baru.', '/ppdb/verifikasi'),
  ('musyrif'::public.app_role, 'Izin Keluar Asrama Aktif', 'Muhammad Zaki (Al-Farabi 04) izin kontrol kesehatan hingga pukul 16:00.', '/kesantrian/perizinan'),
  ('musyrif'::public.app_role, 'Permohonan Izin Menunggu', 'Khansa Qonita mengajukan izin menjenguk keluarga.', '/kesantrian/perizinan'),
  ('guru'::public.app_role, 'Target Setoran Harian', 'Silakan lengkapi input setoran halaqah pagi hari ini.', '/tahfidz/input-setoran'),
  ('guru'::public.app_role, 'Batas Input Nilai UAS', 'Segera finalisasi nilai rapor semester genap 2024/2025.', '/akademik/nilai')
) as v(target_role, title, detail, target_path)
where not exists (select 1 from public.notifications limit 1);
