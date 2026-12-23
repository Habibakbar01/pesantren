import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAuth } from '../_lib/auth.js';
import { allowMethods, handleApiError, sendJson } from '../_lib/http.js';
import { getSupabaseAdmin } from '../_lib/supabase.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!allowMethods(req, res, ['GET'])) return;

  const auth = await requireAuth(req, res, ['administrator', 'bendahara', 'guru', 'musyrif']);
  if (!auth) return;

  try {
    const supabase = getSupabaseAdmin();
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
      supabase.from('santri').select('id, hafalan_halaman, juz_selesai, status_spp, status_aktif', { count: 'exact' }),
      supabase.from('pegawai').select('id, status', { count: 'exact' }),
      supabase.from('kelas').select('id', { count: 'exact', head: true }),
      supabase.from('kamar_asrama').select('id, kapasitas'),
      supabase.from('setoran_tahfidz').select('id, halaman, nilai, tanggal'),
      supabase.from('izin_keluar').select('id, status'),
      supabase.from('pelanggaran').select('id, status'),
      supabase.from('ppdb_applicants').select('id, status'),
      supabase.from('transaksi_spp').select('id, nominal, status'),
      supabase.from('presensi_kelas').select('id, status, tanggal').eq('tanggal', today),
      supabase.from('halaqah').select('id', { count: 'exact', head: true }),
    ]);

    const santriRows = santriRes.data ?? [];
    const totalSantri = santriRes.count ?? santriRows.length;
    const totalHafalanHalaman = santriRows.reduce((s, r) => s + (Number(r.hafalan_halaman) || 0), 0);
    const totalSantriTunggakan = santriRows.filter((r) => r.status_spp === 'Tunggakan').length;
    const totalSantriLunas = santriRows.filter((r) => r.status_spp === 'Lunas').length;

    const kamarRows = kamarRes.data ?? [];
    const totalKapasitasAsrama = kamarRows.reduce((s, r) => s + (Number(r.kapasitas) || 0), 0);

    const setoranRows = setoranRes.data ?? [];
    const totalSetoran = setoranRows.length;
    const avgNilaiTahfidz =
      totalSetoran > 0
        ? Math.round(
            (setoranRows.reduce((s, r) => s + (Number(r.nilai) || 0), 0) / totalSetoran) * 10
          ) / 10
        : 0;

    const izinRows = izinRes.data ?? [];
    const izinAktif = izinRows.filter((i) => i.status === 'Sedang Keluar' || i.status === 'Disetujui').length;

    const pelanggaranRows = pelanggaranRes.data ?? [];
    const pelanggaranTotal = pelanggaranRows.length;
    const pelanggaranSelesai = pelanggaranRows.filter((p) => p.status === 'Selesai Dibina').length;

    const ppdbRows = ppdbRes.data ?? [];
    const ppdbTotal = ppdbRows.length;
    const ppdbDiterima = ppdbRows.filter((p) => p.status === 'Diterima' || p.status === 'Daftar Ulang').length;
    const ppdbDaftarUlang = ppdbRows.filter((p) => p.status === 'Daftar Ulang').length;

    const trxRows = trxRes.data ?? [];
    const totalPemasukanLunas = trxRows
      .filter((t) => t.status === 'Lunas')
      .reduce((s, t) => s + (Number(t.nominal) || 0), 0);
    const totalPendingVerifikasi = trxRows.filter((t) => t.status === 'Verifikasi').length;
    const totalTunggakanNominal = trxRows
      .filter((t) => t.status === 'Tunggakan' || t.status === 'Belum Dibayar')
      .reduce((s, t) => s + (Number(t.nominal) || 0), 0);

    const presensiRows = presensiRes.data ?? [];
    const hadirHariIni = presensiRows.filter((p) => p.status === 'Hadir').length;
    const presensiPersen =
      presensiRows.length > 0
        ? Math.round((hadirHariIni / presensiRows.length) * 1000) / 10
        : 0;

    return sendJson(res, 200, {
      data: {
        totalSantri,
        totalPegawai: pegawaiRes.count ?? 0,
        totalKelas: kelasRes.count ?? 0,
        totalHalaqah: halaqahRes.count ?? 0,
        totalKamar: kamarRows.length,
        totalKapasitasAsrama,
        totalHafalanHalaman,
        totalSetoran,
        avgNilaiTahfidz,
        izinAktif,
        pelanggaranTotal,
        pelanggaranSelesai,
        ppdbTotal,
        ppdbDiterima,
        ppdbDaftarUlang,
        totalSantriLunas,
        totalSantriTunggakan,
        totalPemasukanLunas,
        totalPendingVerifikasi,
        totalTunggakanNominal,
        presensiHariIniTotal: presensiRows.length,
        presensiHadirHariIni: hadirHariIni,
        presensiPersen,
      },
    });
  } catch (err) {
    return handleApiError(res, err);
  }
}
