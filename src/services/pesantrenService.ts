import { apiFetch } from '../lib/api';
import { formatDateTimeIndo, formatTanggalIndo } from '../lib/constants';
import { supabase } from '../lib/supabase';
import {
  DashboardSummary,
  HalaqahRecord,
  IzinKeluarRecord,
  JadwalPelajaranRecord,
  KamarAsramaRecord,
  KonselingRecord,
  NilaiRaporRecord,
  NotificationItem,
  PaginatedResult,
  PegawaiRecord,
  PelanggaranRecord,
  PengaturanSistemRecord,
  PengumumanRecord,
  PpdbApplicantRecord,
  PresensiKelasRecord,
  ProfileRecord,
  SantriRecord,
  SetoranRecord,
  SimpleMasterRecord,
  TransaksiSppRecord,
  UserRole,
} from '../types';

function makePagination(page: number, limit: number, total: number) {
  return {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

function mapSantri(r: Record<string, unknown>): SantriRecord {
  return {
    id: String(r.id),
    profileId: (r.profile_id as string) ?? null,
    waliProfileId: (r.wali_profile_id as string) ?? null,
    nis: String(r.nis),
    nama: String(r.nama),
    jenisKelamin: r.jenis_kelamin === 'P' ? 'P' : 'L',
    kelasId: (r.kelas_id as string) ?? null,
    kelas: String(r.kelas_nama ?? 'XI IPA 1'),
    program: String(r.program ?? 'Tahfidz Reguler'),
    kamarId: (r.kamar_id as string) ?? null,
    kamar: String(r.kamar_nama ?? 'Al-Farabi 01'),
    halaqahId: (r.halaqah_id as string) ?? null,
    wali: String(r.wali_nama ?? 'Wali Santri'),
    noWaWali: (r.no_wa_wali as string) ?? null,
    targetJuz: Number(r.target_juz ?? 30),
    hafalanHalaman: Number(r.hafalan_halaman ?? 0),
    juzSelesai: Number(r.juz_selesai ?? 0),
    nilaiTahfidz: Number(r.nilai_tahfidz ?? 0),
    kehadiranPersen: Number(r.kehadiran_persen ?? 100),
    statusSpp: (r.status_spp as SantriRecord['statusSpp']) ?? 'Lunas',
    statusAktif: (r.status_aktif as SantriRecord['statusAktif']) ?? 'Aktif',
  };
}

function mapPegawai(r: Record<string, unknown>): PegawaiRecord {
  const persen = Number(r.kehadiran_persen ?? 100);
  return {
    id: String(r.id),
    profileId: (r.profile_id as string) ?? null,
    nip: String(r.nip),
    nama: String(r.nama),
    jabatan: String(r.jabatan),
    unit: String(r.unit),
    noHp: (r.no_hp as string) ?? null,
    email: (r.email as string) ?? null,
    status: (r.status as PegawaiRecord['status']) ?? 'Aktif',
    kehadiranPersen: persen,
    kehadiran: `${Math.round(persen)}%`,
  };
}

// =============================================================================
// DASHBOARD SUMMARY (Server-aggregated, zero hardcoded offsets)
// =============================================================================
export async function fetchDashboardSummary(): Promise<DashboardSummary> {
  const res = await apiFetch<{ data: DashboardSummary }>('/api/laporan/ringkasan');
  return res.data;
}

// Fallback direct Supabase summary if running Vite dev server without `vercel dev`
export async function fetchDashboardSummaryDirect(): Promise<DashboardSummary> {
  try {
    return await fetchDashboardSummary();
  } catch {
    const today = new Date().toISOString().slice(0, 10);
    const [
      santriRes,
      pegawaiRes,
      kelasRes,
      kamarRes,
      setoranRes,
      izinRes,
      pelanggaranRes,
      ppdbRes,
      trxRes,
      presensiRes,
      halaqahRes,
    ] = await Promise.all([
      supabase.from('santri').select('id, hafalan_halaman, status_spp', { count: 'exact' }),
      supabase.from('pegawai').select('id', { count: 'exact', head: true }),
      supabase.from('kelas').select('id', { count: 'exact', head: true }),
      supabase.from('kamar_asrama').select('id, kapasitas'),
      supabase.from('setoran_tahfidz').select('id, nilai'),
      supabase.from('izin_keluar').select('id, status'),
      supabase.from('pelanggaran').select('id, status'),
      supabase.from('ppdb_applicants').select('id, status'),
      supabase.from('transaksi_spp').select('id, nominal, status'),
      supabase.from('presensi_kelas').select('id, status').eq('tanggal', today),
      supabase.from('halaqah').select('id', { count: 'exact', head: true }),
    ]);

    const sRows = santriRes.data ?? [];
    const kRows = kamarRes.data ?? [];
    const stRows = setoranRes.data ?? [];
    const izRows = izinRes.data ?? [];
    const plRows = pelanggaranRes.data ?? [];
    const pRows = ppdbRes.data ?? [];
    const tRows = trxRes.data ?? [];
    const prRows = presensiRes.data ?? [];
    const hadir = prRows.filter((p) => p.status === 'Hadir').length;

    return {
      totalSantri: santriRes.count ?? sRows.length,
      totalPegawai: pegawaiRes.count ?? 0,
      totalKelas: kelasRes.count ?? 0,
      totalHalaqah: halaqahRes.count ?? 0,
      totalKamar: kRows.length,
      totalKapasitasAsrama: kRows.reduce((a, b) => a + Number(b.kapasitas || 0), 0),
      totalHafalanHalaman: sRows.reduce((a, b) => a + Number(b.hafalan_halaman || 0), 0),
      totalSetoran: stRows.length,
      avgNilaiTahfidz:
        stRows.length > 0
          ? Math.round((stRows.reduce((a, b) => a + Number(b.nilai || 0), 0) / stRows.length) * 10) /
            10
          : 0,
      izinAktif: izRows.filter((i) => i.status === 'Sedang Keluar' || i.status === 'Disetujui').length,
      pelanggaranTotal: plRows.length,
      pelanggaranSelesai: plRows.filter((p) => p.status === 'Selesai Dibina').length,
      ppdbTotal: pRows.length,
      ppdbDiterima: pRows.filter((p) => p.status === 'Diterima' || p.status === 'Daftar Ulang').length,
      ppdbDaftarUlang: pRows.filter((p) => p.status === 'Daftar Ulang').length,
      totalSantriLunas: sRows.filter((s) => s.status_spp === 'Lunas').length,
      totalSantriTunggakan: sRows.filter((s) => s.status_spp === 'Tunggakan').length,
      totalPemasukanLunas: tRows
        .filter((t) => t.status === 'Lunas')
        .reduce((a, b) => a + Number(b.nominal || 0), 0),
      totalPendingVerifikasi: tRows.filter((t) => t.status === 'Verifikasi').length,
      totalTunggakanNominal: tRows
        .filter((t) => t.status === 'Tunggakan' || t.status === 'Belum Dibayar')
        .reduce((a, b) => a + Number(b.nominal || 0), 0),
      presensiHariIniTotal: prRows.length,
      presensiHadirHariIni: hadir,
      presensiPersen: prRows.length > 0 ? Math.round((hadir / prRows.length) * 1000) / 10 : 0,
    };
  }
}

// =============================================================================
// SANTRI CRUD
// =============================================================================
export async function listSantri(params: {
  page?: number;
  limit?: number;
  search?: string;
  kelas?: string;
  statusSpp?: string;
} = {}): Promise<PaginatedResult<SantriRecord>> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = supabase
    .from('santri')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (params.search?.trim()) {
    const q = params.search.trim();
    query = query.or(`nama.ilike.%${q}%,nis.ilike.%${q}%,kelas_nama.ilike.%${q}%,wali_nama.ilike.%${q}%`);
  }
  if (params.kelas && params.kelas !== 'Semua') {
    query = query.eq('kelas_nama', params.kelas);
  }
  if (params.statusSpp && params.statusSpp !== 'Semua') {
    query = query.eq('status_spp', params.statusSpp);
  }

  const { data, count, error } = await query;
  if (error) throw error;
  return {
    data: (data ?? []).map(mapSantri),
    pagination: makePagination(page, limit, count ?? 0),
  };
}

export async function listMySantri(): Promise<SantriRecord[]> {
  const { data, error } = await supabase
    .from('santri')
    .select('*')
    .order('nama', { ascending: true });
  if (error) throw error;
  return (data ?? []).map(mapSantri);
}

export async function createSantri(input: {
  nis: string;
  nama: string;
  jenisKelamin: 'L' | 'P';
  kelas: string;
  program: string;
  kamar: string;
  wali: string;
  noWaWali?: string;
  targetJuz?: number;
}): Promise<SantriRecord> {
  const { data, error } = await supabase
    .from('santri')
    .insert({
      nis: input.nis,
      nama: input.nama,
      jenis_kelamin: input.jenisKelamin,
      kelas_nama: input.kelas,
      program: input.program,
      kamar_nama: input.kamar,
      wali_nama: input.wali,
      no_wa_wali: input.noWaWali || null,
      target_juz: input.targetJuz ?? 30,
    })
    .select()
    .single();
  if (error) throw error;
  return mapSantri(data);
}

export async function updateSantri(
  id: string,
  input: Partial<{
    nis: string;
    nama: string;
    jenisKelamin: 'L' | 'P';
    kelas: string;
    program: string;
    kamar: string;
    wali: string;
    noWaWali: string;
    targetJuz: number;
    statusAktif: SantriRecord['statusAktif'];
  }>
): Promise<SantriRecord> {
  const payload: Record<string, unknown> = {};
  if (input.nis !== undefined) payload.nis = input.nis;
  if (input.nama !== undefined) payload.nama = input.nama;
  if (input.jenisKelamin !== undefined) payload.jenis_kelamin = input.jenisKelamin;
  if (input.kelas !== undefined) payload.kelas_nama = input.kelas;
  if (input.program !== undefined) payload.program = input.program;
  if (input.kamar !== undefined) payload.kamar_nama = input.kamar;
  if (input.wali !== undefined) payload.wali_nama = input.wali;
  if (input.noWaWali !== undefined) payload.no_wa_wali = input.noWaWali || null;
  if (input.targetJuz !== undefined) payload.target_juz = input.targetJuz;
  if (input.statusAktif !== undefined) payload.status_aktif = input.statusAktif;

  const { data, error } = await supabase
    .from('santri')
    .update(payload)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return mapSantri(data);
}

export async function deleteSantri(id: string): Promise<void> {
  const { error } = await supabase.from('santri').delete().eq('id', id);
  if (error) throw error;
}

// =============================================================================
// PEGAWAI / GURU / SDM CRUD
// =============================================================================
export async function listPegawai(params: {
  page?: number;
  limit?: number;
  search?: string;
  unit?: string;
} = {}): Promise<PaginatedResult<PegawaiRecord>> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = supabase
    .from('pegawai')
    .select('*', { count: 'exact' })
    .order('nama', { ascending: true })
    .range(from, to);

  if (params.search?.trim()) {
    const q = params.search.trim();
    query = query.or(`nama.ilike.%${q}%,nip.ilike.%${q}%,jabatan.ilike.%${q}%`);
  }
  if (params.unit && params.unit !== 'Semua') {
    query = query.eq('unit', params.unit);
  }

  const { data, count, error } = await query;
  if (error) throw error;
  return {
    data: (data ?? []).map(mapPegawai),
    pagination: makePagination(page, limit, count ?? 0),
  };
}

export async function createPegawai(input: {
  nip: string;
  nama: string;
  jabatan: string;
  unit: string;
  noHp?: string;
  email?: string;
  status: PegawaiRecord['status'];
}): Promise<PegawaiRecord> {
  const { data, error } = await supabase
    .from('pegawai')
    .insert({
      nip: input.nip,
      nama: input.nama,
      jabatan: input.jabatan,
      unit: input.unit,
      no_hp: input.noHp || null,
      email: input.email || null,
      status: input.status,
    })
    .select()
    .single();
  if (error) throw error;
  return mapPegawai(data);
}

export async function updatePegawai(
  id: string,
  input: Partial<{
    nama: string;
    jabatan: string;
    unit: string;
    noHp: string;
    email: string;
    status: PegawaiRecord['status'];
  }>
): Promise<PegawaiRecord> {
  const payload: Record<string, unknown> = {};
  if (input.nama !== undefined) payload.nama = input.nama;
  if (input.jabatan !== undefined) payload.jabatan = input.jabatan;
  if (input.unit !== undefined) payload.unit = input.unit;
  if (input.noHp !== undefined) payload.no_hp = input.noHp || null;
  if (input.email !== undefined) payload.email = input.email || null;
  if (input.status !== undefined) payload.status = input.status;

  const { data, error } = await supabase
    .from('pegawai')
    .update(payload)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return mapPegawai(data);
}

export async function deletePegawai(id: string): Promise<void> {
  const { error } = await supabase.from('pegawai').delete().eq('id', id);
  if (error) throw error;
}

// =============================================================================
// HALAQAH & SETORAN TAHFIDZ
// =============================================================================
export async function listHalaqah(): Promise<HalaqahRecord[]> {
  const { data, error } = await supabase
    .from('halaqah')
    .select('*, pembina:pembina_id(nama)')
    .order('nama', { ascending: true });
  if (error) throw error;
  return (data ?? []).map((r: Record<string, unknown>) => {
    const pembina = Array.isArray(r.pembina) ? r.pembina[0] : (r.pembina as { nama?: string } | null);
    return {
      id: String(r.id),
      nama: String(r.nama),
      program: String(r.program),
      pembinaId: (r.pembina_id as string) ?? null,
      pembinaNama: pembina?.nama ?? 'Belum ditetapkan',
      targetJuz: Number(r.target_juz ?? 30),
      lokasi: String(r.lokasi ?? 'Masjid Utama'),
      jadwal: String(r.jadwal ?? '05:30 - 06:45'),
    };
  });
}

export async function listSetoran(params: {
  page?: number;
  limit?: number;
  jenis?: string;
  santriId?: string;
} = {}): Promise<PaginatedResult<SetoranRecord>> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = supabase
    .from('setoran_tahfidz')
    .select('*, santri:santri_id(nama, kelas_nama)', { count: 'exact' })
    .order('tanggal', { ascending: false })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (params.jenis && params.jenis !== 'Semua') {
    query = query.eq('jenis', params.jenis);
  }
  if (params.santriId) {
    query = query.eq('santri_id', params.santriId);
  }

  const { data, count, error } = await query;
  if (error) throw error;

  return {
    data: (data ?? []).map((r: Record<string, unknown>) => {
      const s = Array.isArray(r.santri)
        ? r.santri[0]
        : (r.santri as { nama?: string; kelas_nama?: string } | null);
      return {
        id: String(r.id),
        santriId: String(r.santri_id),
        santriNama: s?.nama ?? 'Santri',
        kelas: s?.kelas_nama ?? '-',
        halaqahId: (r.halaqah_id as string) ?? null,
        ustadzId: (r.ustadz_id as string) ?? null,
        juzSurah: String(r.juz_surah),
        jenis: (r.jenis as SetoranRecord['jenis']) ?? 'Ziyadah',
        halaman: Number(r.halaman ?? 1),
        predikat: String(r.predikat ?? 'Mumtaz (A)'),
        nilai: Number(r.nilai ?? 0),
        ustadz: String(r.ustadz_nama ?? '-'),
        catatan: (r.catatan as string) ?? null,
        tanggal: formatTanggalIndo(r.tanggal as string),
      };
    }),
    pagination: makePagination(page, limit, count ?? 0),
  };
}

export async function createSetoran(input: {
  santriId: string;
  juzSurah: string;
  jenis: 'Ziyadah' | 'Murajaah';
  halaman: number;
  predikat: string;
  nilai: number;
  ustadz: string;
  catatan?: string;
  tanggal: string;
}): Promise<void> {
  const { error } = await supabase.from('setoran_tahfidz').insert({
    santri_id: input.santriId,
    juz_surah: input.juzSurah,
    jenis: input.jenis,
    halaman: input.halaman,
    predikat: input.predikat,
    nilai: input.nilai,
    ustadz_nama: input.ustadz,
    catatan: input.catatan || null,
    tanggal: input.tanggal,
  });
  if (error) throw error;
}

export async function deleteSetoran(id: string): Promise<void> {
  const { error } = await supabase.from('setoran_tahfidz').delete().eq('id', id);
  if (error) throw error;
}

// =============================================================================
// KESANTRIAN: KAMAR, IZIN KELUAR, PELANGGARAN, KONSELING
// =============================================================================
export async function listKamarAsrama(): Promise<KamarAsramaRecord[]> {
  const [kamarRes, santriRes] = await Promise.all([
    supabase.from('kamar_asrama').select('*, musyrif:musyrif_id(nama)').order('nama'),
    supabase.from('santri').select('kamar_id, kamar_nama').eq('status_aktif', 'Aktif'),
  ]);
  if (kamarRes.error) throw kamarRes.error;
  const counts = new Map<string, number>();
  for (const s of santriRes.data ?? []) {
    const key = String(s.kamar_nama ?? '');
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return (kamarRes.data ?? []).map((r: Record<string, unknown>) => {
    const m = Array.isArray(r.musyrif) ? r.musyrif[0] : (r.musyrif as { nama?: string } | null);
    const nama = String(r.nama);
    return {
      id: String(r.id),
      nama,
      gedung: String(r.gedung ?? 'Asrama Putra'),
      kapasitas: Number(r.kapasitas ?? 8),
      musyrifId: (r.musyrif_id as string) ?? null,
      musyrifNama: m?.nama ?? 'Musyrif Asrama',
      terisi: counts.get(nama) ?? 0,
    };
  });
}

export async function listIzinKeluar(params: {
  page?: number;
  limit?: number;
  status?: string;
} = {}): Promise<PaginatedResult<IzinKeluarRecord>> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = supabase
    .from('izin_keluar')
    .select('*, santri:santri_id(nama, kamar_nama)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (params.status && params.status !== 'Semua') {
    query = query.eq('status', params.status);
  }

  const { data, count, error } = await query;
  if (error) throw error;
  return {
    data: (data ?? []).map((r: Record<string, unknown>) => {
      const s = Array.isArray(r.santri)
        ? r.santri[0]
        : (r.santri as { nama?: string; kamar_nama?: string } | null);
      return {
        id: String(r.id),
        santriId: String(r.santri_id),
        santriNama: s?.nama ?? 'Santri',
        kamar: s?.kamar_nama ? `Asrama ${s.kamar_nama}` : '-',
        keperluan: String(r.keperluan),
        jadwalKeluar: formatDateTimeIndo(r.jadwal_keluar as string),
        jadwalKembali: formatDateTimeIndo(r.jadwal_kembali as string),
        waktuKembaliAktual: r.waktu_kembali_aktual
          ? formatDateTimeIndo(r.waktu_kembali_aktual as string)
          : null,
        status: (r.status as IzinKeluarRecord['status']) ?? 'Disetujui',
        catatan: (r.catatan as string) ?? null,
      };
    }),
    pagination: makePagination(page, limit, count ?? 0),
  };
}

export async function createIzinKeluar(input: {
  santriId: string;
  keperluan: string;
  jadwalKembali: string;
  status: IzinKeluarRecord['status'];
}): Promise<void> {
  const { error } = await supabase.from('izin_keluar').insert({
    santri_id: input.santriId,
    keperluan: input.keperluan,
    jadwal_kembali: new Date(input.jadwalKembali).toISOString(),
    status: input.status,
  });
  if (error) throw error;
}

export async function updateIzinStatus(
  id: string,
  status: IzinKeluarRecord['status']
): Promise<void> {
  const payload: Record<string, unknown> = { status };
  if (status === 'Sudah Kembali') {
    payload.waktu_kembali_aktual = new Date().toISOString();
  }
  const { error } = await supabase.from('izin_keluar').update(payload).eq('id', id);
  if (error) throw error;
}

export async function listPelanggaran(): Promise<PelanggaranRecord[]> {
  const { data, error } = await supabase
    .from('pelanggaran')
    .select('*, santri:santri_id(nama, kelas_nama)')
    .order('tanggal', { ascending: false });
  if (error) throw error;
  return (data ?? []).map((r: Record<string, unknown>) => {
    const s = Array.isArray(r.santri)
      ? r.santri[0]
      : (r.santri as { nama?: string; kelas_nama?: string } | null);
    return {
      id: String(r.id),
      santriId: String(r.santri_id),
      santriNama: s?.nama ?? 'Santri',
      kelas: s?.kelas_nama ?? '-',
      kategori: String(r.kategori),
      deskripsi: String(r.deskripsi),
      poin: Number(r.poin ?? 0),
      pembinaan: String(r.pembinaan),
      tanggal: formatTanggalIndo(r.tanggal as string),
      status: (r.status as PelanggaranRecord['status']) ?? 'Dalam Pantauan',
    };
  });
}

export async function createPelanggaran(input: {
  santriId: string;
  kategori: string;
  deskripsi: string;
  poin: number;
  pembinaan: string;
  status: PelanggaranRecord['status'];
}): Promise<void> {
  const { error } = await supabase.from('pelanggaran').insert({
    santri_id: input.santriId,
    kategori: input.kategori,
    deskripsi: input.deskripsi,
    poin: input.poin,
    pembinaan: input.pembinaan,
    status: input.status,
  });
  if (error) throw error;
}

export async function updatePelanggaranStatus(
  id: string,
  status: PelanggaranRecord['status']
): Promise<void> {
  const { error } = await supabase.from('pelanggaran').update({ status }).eq('id', id);
  if (error) throw error;
}

export async function listKonseling(): Promise<KonselingRecord[]> {
  const { data, error } = await supabase
    .from('konseling')
    .select('*, santri:santri_id(nama)')
    .order('jadwal', { ascending: false });
  if (error) throw error;
  return (data ?? []).map((r: Record<string, unknown>) => {
    const s = Array.isArray(r.santri) ? r.santri[0] : (r.santri as { nama?: string } | null);
    return {
      id: String(r.id),
      santriId: (r.santri_id as string) ?? null,
      santriNama: s?.nama ?? 'Santri',
      konselorId: (r.konselor_id as string) ?? null,
      konselorNama: String(r.konselor_nama ?? 'Ust. Abdul Mughni'),
      topik: String(r.topik),
      catatan: (r.catatan as string) ?? null,
      lokasi: String(r.lokasi ?? 'Ruang BK Asrama'),
      jadwal: formatDateTimeIndo(r.jadwal as string),
      status: (r.status as KonselingRecord['status']) ?? 'Terjadwal',
    };
  });
}

export async function createKonseling(input: {
  santriId: string;
  konselorNama: string;
  topik: string;
  lokasi: string;
  jadwal: string;
  status: KonselingRecord['status'];
}): Promise<void> {
  const { error } = await supabase.from('konseling').insert({
    santri_id: input.santriId,
    konselor_nama: input.konselorNama,
    topik: input.topik,
    lokasi: input.lokasi,
    jadwal: new Date(input.jadwal).toISOString(),
    status: input.status,
  });
  if (error) throw error;
}

export async function updateKonselingStatus(
  id: string,
  status: KonselingRecord['status']
): Promise<void> {
  const { error } = await supabase.from('konseling').update({ status }).eq('id', id);
  if (error) throw error;
}

// =============================================================================
// KEUANGAN: TRANSAKSI SPP & UPLOAD BUKTI
// =============================================================================
export async function listTransaksi(params: {
  page?: number;
  limit?: number;
  status?: string;
  santriId?: string;
  search?: string;
} = {}): Promise<PaginatedResult<TransaksiSppRecord>> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = supabase
    .from('transaksi_spp')
    .select('*, santri:santri_id(nama, kelas_nama)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (params.status && params.status !== 'Semua') {
    if (params.status === 'UNPAID_GROUP') {
      query = query.in('status', ['Tunggakan', 'Belum Dibayar']);
    } else {
      query = query.eq('status', params.status);
    }
  }
  if (params.santriId) {
    query = query.eq('santri_id', params.santriId);
  }
  if (params.search?.trim()) {
    const q = params.search.trim();
    query = query.or(`no_invoice.ilike.%${q}%,jenis_tagihan.ilike.%${q}%`);
  }

  const { data, count, error } = await query;
  if (error) throw error;

  return {
    data: (data ?? []).map((r: Record<string, unknown>) => {
      const s = Array.isArray(r.santri)
        ? r.santri[0]
        : (r.santri as { nama?: string; kelas_nama?: string } | null);
      const tglRaw = (r.tanggal_bayar || r.jatuh_tempo || r.created_at) as string;
      return {
        id: String(r.id),
        noInvoice: String(r.no_invoice),
        santriId: String(r.santri_id),
        santriNama: s?.nama ?? 'Santri',
        kelas: s?.kelas_nama ?? '-',
        jenisTagihan: String(r.jenis_tagihan),
        periode: (r.periode as string) ?? null,
        nominal: Number(r.nominal ?? 0),
        jatuhTempo: (r.jatuh_tempo as string) ?? null,
        tanggal: formatTanggalIndo(tglRaw),
        tanggalBayar: (r.tanggal_bayar as string) ?? null,
        tanggalTransfer: (r.tanggal_transfer as string) ?? null,
        buktiUrl: (r.bukti_url as string) ?? null,
        catatan: (r.catatan as string) ?? null,
        status: (r.status as TransaksiSppRecord['status']) ?? 'Belum Dibayar',
      };
    }),
    pagination: makePagination(page, limit, count ?? 0),
  };
}

export async function createTransaksi(input: {
  santriId: string;
  jenisTagihan: string;
  periode?: string;
  nominal: number;
  jatuhTempo?: string;
}): Promise<void> {
  const ym = new Date().toISOString().slice(0, 7).replace('-', '');
  const rand = Math.floor(1000 + Math.random() * 9000);
  const noInvoice = `INV-${ym}-${rand}`;
  const { error } = await supabase.from('transaksi_spp').insert({
    no_invoice: noInvoice,
    santri_id: input.santriId,
    jenis_tagihan: input.jenisTagihan,
    periode: input.periode || null,
    nominal: input.nominal,
    jatuh_tempo: input.jatuhTempo || null,
    status: 'Belum Dibayar',
  });
  if (error) throw error;
}

export async function verifyTransaksiApi(
  transaksiId: string,
  action: 'approve' | 'reject',
  catatan?: string
): Promise<void> {
  await apiFetch('/api/keuangan/verifikasi', {
    method: 'POST',
    body: JSON.stringify({ transaksiId, action, catatan }),
  });
}

export async function uploadBuktiPembayaran(userId: string, file: File): Promise<string> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const path = `${userId}/${Date.now()}_${safeName}`;
  const { error } = await supabase.storage
    .from('bukti-pembayaran')
    .upload(path, file, { upsert: false });
  if (error) throw error;
  return path;
}

export async function konfirmasiPembayaranWali(input: {
  transaksiId: string;
  tanggalTransfer: string;
  buktiUrl?: string | null;
  catatan?: string | null;
}): Promise<void> {
  await apiFetch('/api/keuangan/konfirmasi-wali', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function getBuktiSignedUrl(path: string): Promise<string | null> {
  const { data, error } = await supabase.storage
    .from('bukti-pembayaran')
    .createSignedUrl(path, 300);
  if (error) return null;
  return data.signedUrl;
}

// =============================================================================
// PPDB ONLINE (Public via API, Admin via Supabase RLS)
// =============================================================================
export async function registerPpdbPublic(input: {
  nama: string;
  jenjang: string;
  asalSekolah?: string;
  namaWali: string;
  noWa: string;
  email?: string;
  berkasStatus?: string;
}): Promise<{ no_pendaftaran: string; nama: string; status: string }> {
  const res = await apiFetch<{
    data: { no_pendaftaran: string; nama: string; status: string };
  }>('/api/ppdb/register', {
    method: 'POST',
    requireAuth: false,
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function lookupPpdbStatusPublic(no: string): Promise<{
  no_pendaftaran: string;
  nama: string;
  jenjang: string;
  berkas_status: string;
  jadwal_interview: string;
  status: string;
}> {
  const res = await apiFetch<{
    data: {
      no_pendaftaran: string;
      nama: string;
      jenjang: string;
      berkas_status: string;
      jadwal_interview: string;
      status: string;
    };
  }>(`/api/ppdb/status?no=${encodeURIComponent(no)}`, {
    requireAuth: false,
  });
  return res.data;
}

export async function listPpdb(params: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
} = {}): Promise<PaginatedResult<PpdbApplicantRecord>> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = supabase
    .from('ppdb_applicants')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (params.search?.trim()) {
    const q = params.search.trim();
    query = query.or(`nama.ilike.%${q}%,no_pendaftaran.ilike.%${q}%,nama_wali.ilike.%${q}%`);
  }
  if (params.status && params.status !== 'Semua') {
    query = query.eq('status', params.status);
  }

  const { data, count, error } = await query;
  if (error) throw error;
  return {
    data: (data ?? []).map((r: Record<string, unknown>) => ({
      id: String(r.id),
      noPendaftaran: String(r.no_pendaftaran),
      nama: String(r.nama),
      jenjang: String(r.jenjang),
      asalSekolah: (r.asal_sekolah as string) ?? null,
      namaWali: String(r.nama_wali),
      noWa: String(r.no_wa),
      email: (r.email as string) ?? null,
      berkas: String(r.berkas_status ?? 'Menunggu Berkas'),
      berkasUrl: (r.berkas_url as string) ?? null,
      jadwalInterview: String(r.jadwal_interview ?? 'Belum Dijadwalkan'),
      catatanPanitia: (r.catatan_panitia as string) ?? null,
      status: (r.status as PpdbApplicantRecord['status']) ?? 'Verifikasi',
      createdAt: formatTanggalIndo(r.created_at as string),
    })),
    pagination: makePagination(page, limit, count ?? 0),
  };
}

export async function createPpdbAdmin(input: {
  nama: string;
  jenjang: string;
  namaWali: string;
  noWa: string;
  jadwalInterview?: string;
}): Promise<void> {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  const { error } = await supabase.from('ppdb_applicants').insert({
    no_pendaftaran: `PPDB-${year}-${rand}`,
    nama: input.nama,
    jenjang: input.jenjang,
    nama_wali: input.namaWali,
    no_wa: input.noWa,
    berkas_status: 'Lengkap (4/4)',
    jadwal_interview: input.jadwalInterview || 'Belum Dijadwalkan',
    status: 'Verifikasi',
  });
  if (error) throw error;
}

export async function updatePpdbStatus(
  id: string,
  status: PpdbApplicantRecord['status'],
  jadwalInterview?: string
): Promise<void> {
  const payload: Record<string, unknown> = { status };
  if (jadwalInterview !== undefined) payload.jadwal_interview = jadwalInterview;
  const { error } = await supabase.from('ppdb_applicants').update(payload).eq('id', id);
  if (error) throw error;
}

// =============================================================================
// AKADEMIK: JADWAL, PRESENSI, NILAI RAPOR
// =============================================================================
export async function listJadwal(kelas?: string): Promise<JadwalPelajaranRecord[]> {
  let query = supabase
    .from('jadwal_pelajaran')
    .select('*')
    .order('jam_mulai', { ascending: true });
  if (kelas && kelas !== 'Semua') {
    query = query.eq('kelas_nama', kelas);
  }
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []).map((r: Record<string, unknown>) => ({
    id: String(r.id),
    hari: String(r.hari),
    jamMulai: String(r.jam_mulai),
    jamSelesai: String(r.jam_selesai),
    jam: `${r.jam_mulai} – ${r.jam_selesai}`,
    kelasId: (r.kelas_id as string) ?? null,
    kelas: String(r.kelas_nama),
    mapelId: (r.mapel_id as string) ?? null,
    mapel: String(r.mapel_nama),
    pengajarId: (r.pengajar_id as string) ?? null,
    pengajar: String(r.pengajar_nama),
    ruangId: (r.ruang_id as string) ?? null,
    ruang: String(r.ruang_nama),
    status: (r.status as JadwalPelajaranRecord['status']) ?? 'Terjadwal',
  }));
}

export async function listPresensi(tanggal: string, kelas?: string): Promise<PresensiKelasRecord[]> {
  const santriRes = await supabase
    .from('santri')
    .select('id, nis, nama, kelas_nama')
    .eq('status_aktif', 'Aktif')
    .order('nama', { ascending: true });
  if (santriRes.error) throw santriRes.error;

  let filteredSantri = santriRes.data ?? [];
  if (kelas && kelas !== 'Semua') {
    filteredSantri = filteredSantri.filter((s) => s.kelas_nama === kelas);
  }

  const presensiRes = await supabase
    .from('presensi_kelas')
    .select('*')
    .eq('tanggal', tanggal);
  if (presensiRes.error) throw presensiRes.error;

  const bySantri = new Map<string, Record<string, unknown>>();
  for (const row of presensiRes.data ?? []) {
    bySantri.set(String(row.santri_id), row);
  }

  return filteredSantri.map((s) => {
    const existing = bySantri.get(String(s.id));
    return {
      id: existing ? String(existing.id) : `new-${s.id}`,
      santriId: String(s.id),
      nis: String(s.nis),
      nama: String(s.nama),
      kelas: String(s.kelas_nama),
      tanggal,
      status: (existing?.status as PresensiKelasRecord['status']) ?? 'Hadir',
      keterangan: (existing?.keterangan as string) ?? null,
    };
  });
}

export async function upsertPresensi(
  santriId: string,
  tanggal: string,
  status: PresensiKelasRecord['status']
): Promise<void> {
  const { error } = await supabase.from('presensi_kelas').upsert(
    { santri_id: santriId, tanggal, status },
    { onConflict: 'santri_id,tanggal' }
  );
  if (error) throw error;
}

export async function listNilaiRapor(params: { kelas?: string; santriId?: string } = {}): Promise<NilaiRaporRecord[]> {
  let query = supabase
    .from('nilai_rapor')
    .select('*, santri:santri_id(nama, kelas_nama)')
    .order('created_at', { ascending: false });
  if (params.santriId) {
    query = query.eq('santri_id', params.santriId);
  }
  const { data, error } = await query;
  if (error) throw error;

  let rows = (data ?? []).map((r: Record<string, unknown>) => {
    const s = Array.isArray(r.santri)
      ? r.santri[0]
      : (r.santri as { nama?: string; kelas_nama?: string } | null);
    return {
      id: String(r.id),
      santriId: String(r.santri_id),
      santriNama: s?.nama ?? 'Santri',
      kelas: s?.kelas_nama ?? '-',
      mapel: String(r.mapel_nama),
      uts: Number(r.uts ?? 0),
      uas: Number(r.uas ?? 0),
      akhir: Number(r.akhir ?? 0),
      predikat: String(r.predikat ?? 'B'),
      catatan: (r.catatan as string) ?? null,
    };
  });
  if (params.kelas && params.kelas !== 'Semua') {
    rows = rows.filter((r) => r.kelas === params.kelas);
  }
  return rows;
}

export async function updateNilaiRapor(id: string, uts: number, uas: number): Promise<void> {
  const { error } = await supabase.from('nilai_rapor').update({ uts, uas }).eq('id', id);
  if (error) throw error;
}

export async function createNilaiRapor(input: {
  santriId: string;
  mapelNama: string;
  uts: number;
  uas: number;
}): Promise<void> {
  const { error } = await supabase.from('nilai_rapor').insert({
    santri_id: input.santriId,
    mapel_nama: input.mapelNama,
    uts: input.uts,
    uas: input.uas,
  });
  if (error) throw error;
}

// =============================================================================
// PENGUMUMAN & NOTIFIKASI
// =============================================================================
export async function listPengumuman(kategori?: string): Promise<PengumumanRecord[]> {
  let query = supabase
    .from('pengumuman')
    .select('*')
    .order('tanggal_terbit', { ascending: false })
    .order('created_at', { ascending: false });
  if (kategori && kategori !== 'Semua') {
    query = query.eq('kategori', kategori);
  }
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []).map((r: Record<string, unknown>) => ({
    id: String(r.id),
    judul: String(r.judul),
    isi: String(r.isi),
    kategori: (r.kategori as PengumumanRecord['kategori']) ?? 'Umum',
    tanggal: formatTanggalIndo(r.tanggal_terbit as string),
    isPublished: Boolean(r.is_published ?? true),
  }));
}

export async function createPengumuman(input: {
  judul: string;
  isi: string;
  kategori: PengumumanRecord['kategori'];
  isPublished: boolean;
}): Promise<void> {
  const { error } = await supabase.from('pengumuman').insert({
    judul: input.judul,
    isi: input.isi,
    kategori: input.kategori,
    is_published: input.isPublished,
    tanggal_terbit: new Date().toISOString().slice(0, 10),
  });
  if (error) throw error;
}

export async function deletePengumuman(id: string): Promise<void> {
  const { error } = await supabase.from('pengumuman').delete().eq('id', id);
  if (error) throw error;
}

export async function listNotifications(): Promise<NotificationItem[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(15);
  if (error) throw error;
  return (data ?? []).map((r: Record<string, unknown>) => ({
    id: String(r.id),
    title: String(r.title),
    detail: String(r.detail),
    time: formatDateTimeIndo(r.created_at as string),
    read: Boolean(r.is_read),
    targetPath: (r.target_path as string) ?? null,
  }));
}

export async function markAllNotificationsRead(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .in('id', ids);
  if (error) throw error;
}

// =============================================================================
// PENGATURAN SISTEM & USER MANAGEMENT (Admin API)
// =============================================================================
export async function getPengaturanSistem(): Promise<PengaturanSistemRecord | null> {
  const { data, error } = await supabase
    .from('pengaturan_sistem')
    .select('*')
    .eq('id', 1)
    .maybeSingle();
  if (error || !data) return null;
  return {
    id: Number(data.id),
    namaLembaga: String(data.nama_lembaga),
    motto: String(data.motto),
    tahunAjaranAktif: String(data.tahun_ajaran_aktif),
    semesterAktif: String(data.semester_aktif),
    vaPrefix: String(data.va_prefix),
    waNotifEnabled: Boolean(data.wa_notif_enabled),
    autoReminderEnabled: Boolean(data.auto_reminder_enabled),
    alamat: String(data.alamat),
    telepon: String(data.telepon),
    emailLembaga: String(data.email_lembaga),
  };
}

export async function savePengaturanSistem(input: Omit<PengaturanSistemRecord, 'id' | 'semesterAktif'>): Promise<void> {
  const semester = input.tahunAjaranAktif.includes('Ganjil') ? 'Ganjil' : 'Genap';
  const { error } = await supabase
    .from('pengaturan_sistem')
    .upsert({
      id: 1,
      nama_lembaga: input.namaLembaga,
      motto: input.motto,
      tahun_ajaran_aktif: input.tahunAjaranAktif,
      semester_aktif: semester,
      va_prefix: input.vaPrefix,
      wa_notif_enabled: input.waNotifEnabled,
      auto_reminder_enabled: input.autoReminderEnabled,
      alamat: input.alamat,
      telepon: input.telepon,
      email_lembaga: input.emailLembaga,
    });
  if (error) throw error;
}

export async function listUsersAdmin(params: {
  page?: number;
  limit?: number;
  q?: string;
  role?: string;
} = {}): Promise<PaginatedResult<ProfileRecord>> {
  const qs = new URLSearchParams();
  if (params.page) qs.set('page', String(params.page));
  if (params.limit) qs.set('limit', String(params.limit));
  if (params.q) qs.set('q', params.q);
  if (params.role && params.role !== 'semua') qs.set('role', params.role);

  const res = await apiFetch<{
    data: Array<Record<string, unknown>>;
    pagination: PaginatedResult<ProfileRecord>['pagination'];
  }>(`/api/admin/users?${qs.toString()}`);

  return {
    data: res.data.map((r) => ({
      id: String(r.id),
      email: String(r.email),
      fullName: String(r.full_name),
      role: r.role as UserRole,
      phone: (r.phone as string) ?? null,
      nip: (r.nip as string) ?? null,
      nis: (r.nis as string) ?? null,
      isActive: Boolean(r.is_active),
      createdAt: formatTanggalIndo(r.created_at as string),
    })),
    pagination: res.pagination,
  };
}

export async function createUserAdmin(input: {
  email: string;
  password: string;
  fullName: string;
  role: UserRole;
  phone?: string;
}): Promise<void> {
  await apiFetch('/api/admin/users', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateUserAdmin(
  id: string,
  input: { role?: UserRole; isActive?: boolean; fullName?: string }
): Promise<void> {
  await apiFetch(`/api/admin/users/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

// =============================================================================
// GENERIC MASTER TABLE LIST & COUNTS
// =============================================================================
export async function fetchMasterCounts(): Promise<Record<string, number>> {
  const [
    santri,
    pegawai,
    kelas,
    halaqah,
    jurusan,
    mapel,
    kitab,
    tahunAjaran,
    ruang,
    kamar,
    jabatan,
    profiles,
  ] = await Promise.all([
    supabase.from('santri').select('id', { count: 'exact', head: true }),
    supabase.from('pegawai').select('id', { count: 'exact', head: true }),
    supabase.from('kelas').select('id', { count: 'exact', head: true }),
    supabase.from('halaqah').select('id', { count: 'exact', head: true }),
    supabase.from('jurusan').select('id', { count: 'exact', head: true }),
    supabase.from('mapel').select('id', { count: 'exact', head: true }),
    supabase.from('kitab').select('id', { count: 'exact', head: true }),
    supabase.from('tahun_ajaran').select('id', { count: 'exact', head: true }),
    supabase.from('ruang').select('id', { count: 'exact', head: true }),
    supabase.from('kamar_asrama').select('id', { count: 'exact', head: true }),
    supabase.from('jabatan').select('id', { count: 'exact', head: true }),
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
  ]);

  return {
    santri: santri.count ?? 0,
    guru: pegawai.count ?? 0,
    pegawai: pegawai.count ?? 0,
    wali: santri.count ?? 0,
    kelas: kelas.count ?? 0,
    halaqah: halaqah.count ?? 0,
    jurusan: jurusan.count ?? 0,
    mapel: mapel.count ?? 0,
    kitab: kitab.count ?? 0,
    'tahun-ajaran': tahunAjaran.count ?? 0,
    ruang: ruang.count ?? 0,
    kamar: kamar.count ?? 0,
    jabatan: jabatan.count ?? 0,
    rbac: profiles.count ?? 0,
  };
}

export async function listSimpleMaster(entityKey: string): Promise<SimpleMasterRecord[]> {
  switch (entityKey) {
    case 'kelas': {
      const { data, error } = await supabase.from('kelas').select('*').order('nama');
      if (error) throw error;
      return (data ?? []).map((r) => ({
        id: String(r.id),
        kode: String(r.kode),
        nama: String(r.nama),
        subtitle: `Tingkat ${r.tingkat}`,
        meta: 'Aktif',
        raw: r,
      }));
    }
    case 'halaqah': {
      const rows = await listHalaqah();
      return rows.map((r) => ({
        id: r.id,
        nama: r.nama,
        subtitle: `${r.program} • ${r.pembinaNama}`,
        meta: `Target ${r.targetJuz} Juz • ${r.lokasi}`,
        raw: r as unknown as Record<string, unknown>,
      }));
    }
    case 'jurusan': {
      const { data, error } = await supabase.from('jurusan').select('*').order('nama');
      if (error) throw error;
      return (data ?? []).map((r) => ({
        id: String(r.id),
        kode: String(r.kode),
        nama: String(r.nama),
        subtitle: `Jenjang ${r.jenjang}`,
        meta: 'Aktif',
        raw: r,
      }));
    }
    case 'mapel': {
      const { data, error } = await supabase.from('mapel').select('*').order('nama');
      if (error) throw error;
      return (data ?? []).map((r) => ({
        id: String(r.id),
        kode: String(r.kode),
        nama: String(r.nama),
        subtitle: `Kelompok ${r.kelompok}`,
        meta: `KKM ${r.kkm}`,
        raw: r,
      }));
    }
    case 'kitab': {
      const { data, error } = await supabase.from('kitab').select('*').order('judul');
      if (error) throw error;
      return (data ?? []).map((r) => ({
        id: String(r.id),
        nama: String(r.judul),
        subtitle: String(r.penulis ?? '-'),
        meta: `${r.bidang} • ${r.tingkat}`,
        raw: r,
      }));
    }
    case 'tahun-ajaran': {
      const { data, error } = await supabase.from('tahun_ajaran').select('*').order('nama', { ascending: false });
      if (error) throw error;
      return (data ?? []).map((r) => ({
        id: String(r.id),
        nama: `${r.nama} ${r.semester}`,
        subtitle: `${r.tanggal_mulai ?? '-'} s/d ${r.tanggal_selesai ?? '-'}`,
        meta: r.is_active ? 'Aktif' : 'Arsip',
        isActive: Boolean(r.is_active),
        raw: r,
      }));
    }
    case 'ruang': {
      const { data, error } = await supabase.from('ruang').select('*').order('nama');
      if (error) throw error;
      return (data ?? []).map((r) => ({
        id: String(r.id),
        kode: String(r.kode),
        nama: String(r.nama),
        subtitle: String(r.gedung),
        meta: `Kapasitas ${r.kapasitas}`,
        raw: r,
      }));
    }
    case 'kamar': {
      const rows = await listKamarAsrama();
      return rows.map((r) => ({
        id: r.id,
        nama: r.nama,
        subtitle: `${r.gedung} • ${r.musyrifNama}`,
        meta: `Terisi ${r.terisi ?? 0}/${r.kapasitas}`,
        raw: r as unknown as Record<string, unknown>,
      }));
    }
    case 'jabatan': {
      const { data, error } = await supabase.from('jabatan').select('*').order('nama');
      if (error) throw error;
      return (data ?? []).map((r) => ({
        id: String(r.id),
        kode: String(r.kode),
        nama: String(r.nama),
        subtitle: `Unit ${r.unit}`,
        meta: 'Aktif',
        raw: r,
      }));
    }
    case 'rbac': {
      const { data, error } = await supabase.from('profiles').select('*').order('role');
      if (error) throw error;
      return (data ?? []).map((r) => ({
        id: String(r.id),
        nama: String(r.full_name),
        subtitle: String(r.email),
        meta: String(r.role),
        isActive: Boolean(r.is_active),
        raw: r,
      }));
    }
    default:
      return [];
  }
}

export async function listKelasOptions(): Promise<string[]> {
  const { data } = await supabase.from('kelas').select('nama').order('nama');
  if (data && data.length > 0) return data.map((d) => String(d.nama));
  return ['X IPA 1', 'X IPA 2', 'XI IPA 1', 'XI IPA 2', 'XII IPA 1'];
}

export async function createSimpleMaster(
  entityKey: string,
  payload: Record<string, unknown>
): Promise<void> {
  const tableMap: Record<string, string> = {
    kelas: 'kelas',
    halaqah: 'halaqah',
    jurusan: 'jurusan',
    mapel: 'mapel',
    kitab: 'kitab',
    ruang: 'ruang',
    kamar: 'kamar_asrama',
    jabatan: 'jabatan',
  };
  const table = tableMap[entityKey];
  if (!table) throw new Error('Entitas ini dikelola di modul khusus.');
  const { error } = await supabase.from(table).insert(payload);
  if (error) throw error;
}

export async function deleteSimpleMaster(entityKey: string, id: string): Promise<void> {
  const tableMap: Record<string, string> = {
    kelas: 'kelas',
    halaqah: 'halaqah',
    jurusan: 'jurusan',
    mapel: 'mapel',
    kitab: 'kitab',
    ruang: 'ruang',
    kamar: 'kamar_asrama',
    jabatan: 'jabatan',
  };
  const table = tableMap[entityKey];
  if (!table) throw new Error('Entitas ini tidak dapat dihapus di sini.');
  const { error } = await supabase.from(table).delete().eq('id', id);
  if (error) throw error;
}
