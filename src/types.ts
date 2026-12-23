export type UserRole =
  | 'administrator'
  | 'guru'
  | 'santri'
  | 'wali'
  | 'bendahara'
  | 'musyrif';

export type ScreenId =
  | 'login'
  | 'ppdb-online'
  | 'admin-dashboard'
  | 'admin-analitik'
  | 'master-data'
  | 'modul-akademik'
  | 'modul-tahfidz'
  | 'modul-kesantrian'
  | 'modul-keuangan'
  | 'modul-ppdb'
  | 'pusat-laporan'
  | 'modul-sdm'
  | 'modul-komunikasi'
  | 'pengaturan-sistem'
  | 'guru-dashboard'
  | 'portal-santri'
  | 'portal-wali'
  | 'pembayaran-wali';

export interface SantriRecord {
  id: string;
  nis: string;
  nama: string;
  kelas: string;
  program: string;
  kamar: string;
  wali: string;
  hafalanHalaman: number;
  juzSelesai: number;
  nilaiTahfidz: number;
  kehadiranPersen: number;
  statusSpp: 'Lunas' | 'Tunggakan' | 'Belum Bayar';
}

export interface SetoranRecord {
  id: string;
  santriNama: string;
  kelas: string;
  juzSurah: string;
  jenis: 'Ziyadah' | 'Murajaah';
  halaman: number;
  predikat: string;
  nilai: number;
  ustadz: string;
  tanggal: string;
}

export interface IzinKeluarRecord {
  id: string;
  santriNama: string;
  kamar: string;
  keperluan: string;
  jadwalKembali: string;
  status: 'Sedang Keluar' | 'Disetujui' | 'Sudah Kembali';
}

export interface TransaksiSppRecord {
  id: string;
  noInvoice: string;
  santriNama: string;
  kelas: string;
  jenisTagihan: string;
  nominal: number;
  tanggal: string;
  status: 'Lunas' | 'Verifikasi' | 'Tunggakan' | 'Belum Dibayar';
  tanggalTransfer?: string;
  catatan?: string;
}

export interface PpdbApplicantRecord {
  id: string;
  noPendaftaran: string;
  nama: string;
  jenjang: string;
  namaWali: string;
  noWa: string;
  berkas: string;
  jadwalInterview: string;
  status: 'Diterima' | 'Tes Online' | 'Verifikasi' | 'Daftar Ulang';
}

export interface PengumumanRecord {
  id: string;
  judul: string;
  isi: string;
  tanggal: string;
  kategori: 'Umum' | 'Tahfidz' | 'Keuangan' | 'Kesantrian' | 'Akademik';
}

export interface JadwalPelajaranRecord {
  id: string;
  hari: string;
  jam: string;
  kelas: string;
  mapel: string;
  pengajar: string;
  ruang: string;
  status?: 'Selesai' | 'Berlangsung' | 'Terjadwal';
}

export interface PresensiKelasRecord {
  id: string;
  nis: string;
  nama: string;
  kelas: string;
  status: 'Hadir' | 'Izin' | 'Sakit' | 'Alpa';
}

export interface NilaiRaporRecord {
  id: string;
  santriNama: string;
  kelas: string;
  mapel: string;
  uts: number;
  uas: number;
  akhir: number;
  predikat: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  read: boolean;
  targetScreen?: ScreenId;
}

export interface PegawaiRecord {
  id: string;
  nip: string;
  nama: string;
  jabatan: string;
  unit: string;
  status: 'Aktif' | 'Cuti' | 'Izin';
  kehadiran: string;
}
