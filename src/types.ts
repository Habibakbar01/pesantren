export type UserRole =
  | 'administrator'
  | 'guru'
  | 'santri'
  | 'wali'
  | 'bendahara'
  | 'musyrif';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: PaginationMeta;
}

export interface ProfileRecord {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  phone?: string | null;
  nip?: string | null;
  nis?: string | null;
  avatarUrl?: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface PengaturanSistemRecord {
  id: number;
  namaLembaga: string;
  motto: string;
  tahunAjaranAktif: string;
  semesterAktif: string;
  vaPrefix: string;
  waNotifEnabled: boolean;
  autoReminderEnabled: boolean;
  alamat: string;
  telepon: string;
  emailLembaga: string;
}

export interface SantriRecord {
  id: string;
  profileId?: string | null;
  waliProfileId?: string | null;
  nis: string;
  nama: string;
  jenisKelamin: 'L' | 'P';
  kelasId?: string | null;
  kelas: string;
  program: string;
  kamarId?: string | null;
  kamar: string;
  halaqahId?: string | null;
  wali: string;
  noWaWali?: string | null;
  targetJuz: number;
  hafalanHalaman: number;
  juzSelesai: number;
  nilaiTahfidz: number;
  kehadiranPersen: number;
  statusSpp: 'Lunas' | 'Tunggakan' | 'Belum Bayar';
  statusAktif: 'Aktif' | 'Cuti' | 'Lulus' | 'Mutasi';
}

export interface HalaqahRecord {
  id: string;
  nama: string;
  program: string;
  pembinaId?: string | null;
  pembinaNama?: string;
  targetJuz: number;
  lokasi: string;
  jadwal: string;
}

export interface SetoranRecord {
  id: string;
  santriId: string;
  santriNama: string;
  kelas: string;
  halaqahId?: string | null;
  ustadzId?: string | null;
  juzSurah: string;
  jenis: 'Ziyadah' | 'Murajaah';
  halaman: number;
  predikat: string;
  nilai: number;
  ustadz: string;
  catatan?: string | null;
  tanggal: string;
}

export interface IzinKeluarRecord {
  id: string;
  santriId: string;
  santriNama: string;
  kamar: string;
  keperluan: string;
  jadwalKeluar: string;
  jadwalKembali: string;
  waktuKembaliAktual?: string | null;
  status: 'Menunggu' | 'Disetujui' | 'Sedang Keluar' | 'Sudah Kembali' | 'Ditolak';
  catatan?: string | null;
}

export interface PelanggaranRecord {
  id: string;
  santriId: string;
  santriNama: string;
  kelas: string;
  kategori: string;
  deskripsi: string;
  poin: number;
  pembinaan: string;
  tanggal: string;
  status: 'Dalam Pantauan' | 'Proses Pembinaan' | 'Selesai Dibina';
}

export interface KonselingRecord {
  id: string;
  santriId?: string | null;
  santriNama: string;
  konselorId?: string | null;
  konselorNama: string;
  topik: string;
  catatan?: string | null;
  lokasi: string;
  jadwal: string;
  status: 'Terjadwal' | 'Terkonfirmasi' | 'Selesai' | 'Dibatalkan';
}

export interface TransaksiSppRecord {
  id: string;
  noInvoice: string;
  santriId: string;
  santriNama: string;
  kelas: string;
  jenisTagihan: string;
  periode?: string | null;
  nominal: number;
  jatuhTempo?: string | null;
  tanggal: string;
  tanggalBayar?: string | null;
  tanggalTransfer?: string | null;
  buktiUrl?: string | null;
  catatan?: string | null;
  status: 'Lunas' | 'Verifikasi' | 'Tunggakan' | 'Belum Dibayar';
}

export interface PpdbApplicantRecord {
  id: string;
  noPendaftaran: string;
  nama: string;
  jenjang: string;
  asalSekolah?: string | null;
  namaWali: string;
  noWa: string;
  email?: string | null;
  berkas: string;
  berkasUrl?: string | null;
  jadwalInterview: string;
  catatanPanitia?: string | null;
  status: 'Verifikasi' | 'Tes Online' | 'Diterima' | 'Daftar Ulang' | 'Ditolak';
  createdAt: string;
}

export interface PengumumanRecord {
  id: string;
  judul: string;
  isi: string;
  tanggal: string;
  kategori: 'Umum' | 'Tahfidz' | 'Keuangan' | 'Kesantrian' | 'Akademik';
  isPublished: boolean;
}

export interface JadwalPelajaranRecord {
  id: string;
  hari: string;
  jamMulai: string;
  jamSelesai: string;
  jam: string;
  kelasId?: string | null;
  kelas: string;
  mapelId?: string | null;
  mapel: string;
  pengajarId?: string | null;
  pengajar: string;
  ruangId?: string | null;
  ruang: string;
  status: 'Selesai' | 'Berlangsung' | 'Terjadwal';
}

export interface PresensiKelasRecord {
  id: string;
  santriId: string;
  nis: string;
  nama: string;
  kelas: string;
  tanggal: string;
  status: 'Hadir' | 'Izin' | 'Sakit' | 'Alpa';
  keterangan?: string | null;
}

export interface NilaiRaporRecord {
  id: string;
  santriId: string;
  santriNama: string;
  kelas: string;
  mapel: string;
  uts: number;
  uas: number;
  akhir: number;
  predikat: string;
  catatan?: string | null;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  read: boolean;
  targetPath?: string | null;
}

export interface PegawaiRecord {
  id: string;
  profileId?: string | null;
  nip: string;
  nama: string;
  jabatan: string;
  unit: string;
  noHp?: string | null;
  email?: string | null;
  status: 'Aktif' | 'Cuti' | 'Izin';
  kehadiranPersen: number;
  kehadiran: string;
}

export interface KamarAsramaRecord {
  id: string;
  nama: string;
  gedung: string;
  kapasitas: number;
  musyrifId?: string | null;
  musyrifNama?: string;
  terisi?: number;
}

export interface DashboardSummary {
  totalSantri: number;
  totalPegawai: number;
  totalKelas: number;
  totalHalaqah: number;
  totalKamar: number;
  totalKapasitasAsrama: number;
  totalHafalanHalaman: number;
  totalSetoran: number;
  avgNilaiTahfidz: number;
  izinAktif: number;
  pelanggaranTotal: number;
  pelanggaranSelesai: number;
  ppdbTotal: number;
  ppdbDiterima: number;
  ppdbDaftarUlang: number;
  totalSantriLunas: number;
  totalSantriTunggakan: number;
  totalPemasukanLunas: number;
  totalPendingVerifikasi: number;
  totalTunggakanNominal: number;
  presensiHariIniTotal: number;
  presensiHadirHariIni: number;
  presensiPersen: number;
}

export interface SimpleMasterRecord {
  id: string;
  kode?: string;
  nama: string;
  subtitle?: string;
  meta?: string;
  isActive?: boolean;
  raw: Record<string, unknown>;
}
