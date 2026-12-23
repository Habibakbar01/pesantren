import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Format email tidak valid'),
  password: z.string().min(6, 'Kata sandi minimal 6 karakter'),
});

export const santriSchema = z.object({
  nis: z.string().trim().min(4, 'NIS minimal 4 karakter').max(30),
  nama: z.string().trim().min(3, 'Nama santri minimal 3 karakter').max(120),
  jenisKelamin: z.enum(['L', 'P']),
  kelas: z.string().trim().min(1, 'Kelas wajib diisi'),
  program: z.string().trim().min(1, 'Program wajib diisi'),
  kamar: z.string().trim().min(1, 'Kamar wajib diisi'),
  wali: z.string().trim().min(2, 'Nama wali wajib diisi'),
  noWaWali: z.string().trim().max(25).optional().or(z.literal('')),
  targetJuz: z.coerce.number().int().min(1).max(30),
});

export const pegawaiSchema = z.object({
  nip: z.string().trim().min(4, 'NIP minimal 4 karakter').max(30),
  nama: z.string().trim().min(3, 'Nama minimal 3 karakter').max(120),
  jabatan: z.string().trim().min(2, 'Jabatan wajib diisi'),
  unit: z.string().trim().min(2, 'Unit kerja wajib diisi'),
  noHp: z.string().trim().max(25).optional().or(z.literal('')),
  email: z.string().trim().email('Email tidak valid').optional().or(z.literal('')),
  status: z.enum(['Aktif', 'Cuti', 'Izin']),
});

export const setoranSchema = z.object({
  santriId: z.string().uuid('Pilih santri yang valid'),
  juzSurah: z.string().trim().min(3, 'Juz/Surah wajib diisi').max(150),
  jenis: z.enum(['Ziyadah', 'Murajaah']),
  halaman: z.coerce.number().int().min(1, 'Minimal 1 halaman').max(50),
  predikat: z.string().trim().min(1),
  nilai: z.coerce.number().int().min(0).max(100),
  ustadz: z.string().trim().min(2),
  catatan: z.string().trim().max(300).optional().or(z.literal('')),
  tanggal: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal tidak valid'),
});

export const izinSchema = z.object({
  santriId: z.string().uuid('Pilih santri yang valid'),
  keperluan: z.string().trim().min(3, 'Keperluan izin wajib diisi').max(250),
  jadwalKembali: z.string().min(1, 'Jadwal kembali wajib diisi'),
  status: z.enum(['Menunggu', 'Disetujui', 'Sedang Keluar', 'Sudah Kembali', 'Ditolak']),
});

export const pelanggaranSchema = z.object({
  santriId: z.string().uuid('Pilih santri yang valid'),
  kategori: z.string().trim().min(2, 'Kategori wajib diisi'),
  deskripsi: z.string().trim().min(5, 'Deskripsi minimal 5 karakter').max(300),
  poin: z.coerce.number().int().min(0).max(100),
  pembinaan: z.string().trim().min(3, 'Tindakan pembinaan wajib diisi').max(300),
  status: z.enum(['Dalam Pantauan', 'Proses Pembinaan', 'Selesai Dibina']),
});

export const konselingSchema = z.object({
  santriId: z.string().uuid('Pilih santri yang valid'),
  konselorNama: z.string().trim().min(2, 'Nama konselor wajib diisi'),
  topik: z.string().trim().min(3, 'Topik konseling wajib diisi').max(200),
  lokasi: z.string().trim().min(2, 'Lokasi wajib diisi'),
  jadwal: z.string().min(1, 'Jadwal konseling wajib diisi'),
  status: z.enum(['Terjadwal', 'Terkonfirmasi', 'Selesai', 'Dibatalkan']),
});

export const transaksiSchema = z.object({
  santriId: z.string().uuid('Pilih santri yang valid'),
  jenisTagihan: z.string().trim().min(3, 'Jenis tagihan wajib diisi').max(150),
  periode: z.string().trim().max(40).optional().or(z.literal('')),
  nominal: z.coerce.number().int().positive('Nominal harus lebih dari 0'),
  jatuhTempo: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format jatuh tempo tidak valid').optional().or(z.literal('')),
});

export const ppdbPublicSchema = z.object({
  nama: z.string().trim().min(3, 'Nama calon santri minimal 3 karakter').max(120),
  jenjang: z.enum([
    'MA Tahfizh Reguler',
    'MA IPA Tahfizh',
    'MTs Tahfizh Reguler',
    'MTs Tahfizh Putri',
  ]),
  asalSekolah: z.string().trim().max(120).optional().or(z.literal('')),
  namaWali: z.string().trim().min(3, 'Nama orang tua/wali minimal 3 karakter').max(120),
  noWa: z.string().trim().min(9, 'Nomor WhatsApp minimal 9 digit').max(25),
  email: z.string().trim().email('Format email tidak valid').optional().or(z.literal('')),
});

export const pengumumanSchema = z.object({
  judul: z.string().trim().min(4, 'Judul minimal 4 karakter').max(160),
  isi: z.string().trim().min(8, 'Isi pengumuman minimal 8 karakter').max(2000),
  kategori: z.enum(['Umum', 'Tahfidz', 'Keuangan', 'Kesantrian', 'Akademik']),
  isPublished: z.boolean().default(true),
});

export const nilaiSchema = z.object({
  uts: z.coerce.number().min(0).max(100),
  uas: z.coerce.number().min(0).max(100),
});

export const pengaturanSchema = z.object({
  namaLembaga: z.string().trim().min(3).max(150),
  motto: z.string().trim().min(3).max(200),
  tahunAjaranAktif: z.string().trim().min(4).max(40),
  vaPrefix: z.string().trim().min(2).max(12),
  waNotifEnabled: z.boolean(),
  autoReminderEnabled: z.boolean(),
  alamat: z.string().trim().max(250),
  telepon: z.string().trim().max(40),
  emailLembaga: z.string().trim().email('Email lembaga tidak valid'),
});

export const createUserSchema = z.object({
  email: z.string().trim().email('Email tidak valid'),
  password: z.string().min(8, 'Kata sandi minimal 8 karakter'),
  fullName: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter').max(120),
  role: z.enum(['administrator', 'guru', 'bendahara', 'musyrif', 'santri', 'wali']),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
});
