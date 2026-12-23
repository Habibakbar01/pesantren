import { UserRole } from '../types';

export const LOGO_URL = '/images/misbahunnur-logo.jpg';

export const ROLE_HOME_PATH: Record<UserRole, string> = {
  administrator: '/admin',
  guru: '/guru',
  santri: '/santri',
  wali: '/wali',
  bendahara: '/keuangan',
  musyrif: '/kesantrian',
};

export const ROLE_LABELS: Record<UserRole, { name: string; desc: string; icon: string }> = {
  administrator: {
    name: 'Administrator',
    desc: 'Akses penuh sistem & RBAC',
    icon: 'admin_panel_settings',
  },
  guru: {
    name: 'Guru / Ustadz',
    desc: 'Akademik, presensi, nilai & tahfidz',
    icon: 'school',
  },
  bendahara: {
    name: 'Bendahara',
    desc: 'Tagihan SPP, verifikasi & laporan',
    icon: 'account_balance_wallet',
  },
  musyrif: {
    name: 'Musyrif',
    desc: 'Asrama, perizinan & pembinaan',
    icon: 'home_work',
  },
  santri: {
    name: 'Santri',
    desc: 'Jadwal, hafalan, nilai & SPP pribadi',
    icon: 'person',
  },
  wali: {
    name: 'Wali Santri',
    desc: 'Pantau perkembangan & bayar SPP',
    icon: 'family_restroom',
  },
};

export const MASTER_ENTITIES = [
  { key: 'santri', title: 'Data Santri', icon: 'groups' },
  { key: 'guru', title: 'Data Guru / Ustadz', icon: 'co_present' },
  { key: 'pegawai', title: 'Data Pegawai', icon: 'badge' },
  { key: 'wali', title: 'Data Wali Santri', icon: 'family_restroom' },
  { key: 'kelas', title: 'Data Kelas', icon: 'domain' },
  { key: 'halaqah', title: 'Data Halaqah', icon: 'groups_2' },
  { key: 'jurusan', title: 'Data Jurusan', icon: 'category' },
  { key: 'mapel', title: 'Data Mata Pelajaran', icon: 'auto_stories' },
  { key: 'kitab', title: 'Data Kitab', icon: 'menu_book' },
  { key: 'tahun-ajaran', title: 'Data Tahun Ajaran', icon: 'calendar_month' },
  { key: 'ruang', title: 'Data Ruang', icon: 'meeting_room' },
  { key: 'kamar', title: 'Data Kamar Asrama', icon: 'bed' },
  { key: 'jabatan', title: 'Data Jabatan', icon: 'work' },
  { key: 'rbac', title: 'Hak Akses (RBAC)', icon: 'security' },
] as const;

export function formatRupiah(amount: number): string {
  return `Rp ${Number(amount || 0).toLocaleString('id-ID')}`;
}

export function formatTanggalIndo(dateStr?: string | null): string {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTimeIndo(dateStr?: string | null): string {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function extractErrorMessage(err: unknown): string {
  if (err && typeof err === 'object' && 'message' in err) {
    const msg = String((err as { message: unknown }).message);
    if (msg.includes('Failed to fetch')) {
      return 'Gagal terhubung ke server/database. Periksa koneksi internet atau konfigurasi .env.local.';
    }
    if (msg.includes('Invalid login credentials')) {
      return 'Email atau kata sandi salah. Silakan periksa kembali.';
    }
    if (msg.includes('row-level security')) {
      return 'Akses ditolak oleh kebijakan keamanan database (RLS).';
    }
    return msg;
  }
  return 'Terjadi kesalahan yang tidak diketahui.';
}
