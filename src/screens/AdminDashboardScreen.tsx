import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { getAdminNavItems } from '../components/adminNav';
import { ErrorBanner, LoadingState } from '../components/ui/DataFeedback';
import { extractErrorMessage, formatRupiah } from '../lib/constants';
import {
  fetchDashboardSummaryDirect,
  listPengumuman,
  listSantri,
  listSetoran,
} from '../services/pesantrenService';
import { DashboardSummary, PengumumanRecord, SantriRecord, SetoranRecord } from '../types';

export const AdminDashboardScreen: React.FC = () => {
  const navigate = useNavigate();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [pengumuman, setPengumuman] = useState<PengumumanRecord[]>([]);
  const [topSantri, setTopSantri] = useState<SantriRecord[]>([]);
  const [recentSetoran, setRecentSetoran] = useState<SetoranRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [sum, pg, santriRes, setoranRes] = await Promise.all([
        fetchDashboardSummaryDirect(),
        listPengumuman(),
        listSantri({ limit: 50 }),
        listSetoran({ limit: 6 }),
      ]);
      setSummary(sum);
      setPengumuman(pg);
      setTopSantri(
        [...santriRes.data].sort((a, b) => b.hafalanHalaman - a.hafalanHalaman).slice(0, 5)
      );
      setRecentSetoran(setoranRes.data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const badgeForKategori = (kat: string) => {
    switch (kat) {
      case 'Tahfidz':
        return 'bg-violet-container text-on-violet-container';
      case 'Keuangan':
        return 'bg-warning-container text-on-warning-container';
      case 'Umum':
        return 'bg-success-container text-on-success-container';
      default:
        return 'bg-info-container text-on-info-container';
    }
  };

  const sppTotalCount = Math.max(1, summary?.totalSantri ?? 0);
  const sppLunasPct = Math.round(((summary?.totalSantriLunas ?? 0) / sppTotalCount) * 100);
  const sppTunggakanPct = Math.round(((summary?.totalSantriTunggakan ?? 0) / sppTotalCount) * 100);
  const ppdbTotalSafe = Math.max(1, summary?.ppdbTotal ?? 0);
  const ppdbDiterimaPct = Math.round(((summary?.ppdbDiterima ?? 0) / ppdbTotalSafe) * 100);
  // ppdbDiterima sudah mencakup Daftar Ulang, jadi segmen bar dipisah agar tidak terhitung dua kali.
  const ppdbDaftarUlangPct = Math.min(
    ppdbDiterimaPct,
    Math.round(((summary?.ppdbDaftarUlang ?? 0) / ppdbTotalSafe) * 100)
  );
  const pembinaanTotalSafe = Math.max(1, summary?.pelanggaranTotal ?? 0);
  const pembinaanDonePct = Math.round(((summary?.pelanggaranSelesai ?? 0) / pembinaanTotalSafe) * 100);

  return (
    <AppShell
      profileName="Administrator"
      profileSubtitle="Super Admin"
      profileIcon="admin_panel_settings"
      showActiveDot
      navItems={getAdminNavItems('/admin', navigate)}
      navLabel="Menu Utama"
      bottomBoxTitle="Tahun Ajaran"
      bottomBoxValue="2024/2025 Genap"
      bottomBoxExpandable
      headerTitle="Dashboard Administrator"
      headerSubtitle="Ringkasan real-time seluruh operasional Pesantren Tahfizh Al-Qur'an Misbahunnur"
      showDateAndNotif
      headerActions={
        <button
          type="button"
          onClick={() => navigate('/admin/analitik')}
          className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">insights</span>
          <span>Analitik Eksekutif</span>
        </button>
      }
    >
      {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

      {loading && !summary ? (
        <LoadingState label="Menghitung statistik real-time dari database..." />
      ) : (
        <>
          {/* Primary KPI Row */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
            <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Total Santri Aktif
                </span>
                <span className="w-9 h-9 rounded-full bg-light-primary-soft text-light-on-primary-soft flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">groups</span>
                </span>
              </div>
              <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                {summary?.totalSantri ?? 0}
              </p>
              <p className="font-body text-body-sm text-success">
                {summary?.totalKelas ?? 0} kelas • {summary?.totalHalaqah ?? 0} halaqah
              </p>
            </article>

            <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Guru, Ustadz &amp; Pegawai
                </span>
                <span className="w-9 h-9 rounded-full bg-info-container text-on-info-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">co_present</span>
                </span>
              </div>
              <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                {summary?.totalPegawai ?? 0}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                SDM terdaftar aktif
              </p>
            </article>

            <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Capaian Tahfidz
                </span>
                <span className="w-9 h-9 rounded-full bg-violet-container text-on-violet-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">menu_book</span>
                </span>
              </div>
              <p className="font-headline text-headline-lg text-light-primary-container tabular-nums">
                {(summary?.totalHafalanHalaman ?? 0).toLocaleString('id-ID')} Hal
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                {summary?.totalSetoran ?? 0} setoran • rata-rata {summary?.avgNilaiTahfidz ?? 0}
              </p>
            </article>

            <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Pemasukan Lunas
                </span>
                <span className="w-9 h-9 rounded-full bg-success-container text-on-success-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">payments</span>
                </span>
              </div>
              <p className="font-headline text-headline-lg text-success tabular-nums">
                {formatRupiah(summary?.totalPemasukanLunas ?? 0)}
              </p>
              <p className="font-body text-body-sm text-warning tabular-nums">
                {summary?.totalPendingVerifikasi ?? 0} menunggu verifikasi
              </p>
            </article>
          </section>

          {/* Visual Progress Indicators (Derived Live from DB) */}
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-2">
              <div className="flex justify-between text-body-sm">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Presensi Hari Ini
                </span>
                <strong className="tabular-nums text-success">{summary?.presensiPersen ?? 0}%</strong>
              </div>
              <div className="w-full h-2.5 rounded-full bg-light-surface-container-high overflow-hidden">
                <div
                  className="h-full rounded-full bg-success transition-all"
                  style={{ width: `${Math.min(100, summary?.presensiPersen ?? 0)}%` }}
                />
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                {summary?.presensiHadirHariIni ?? 0} / {summary?.presensiHariIniTotal ?? 0} santri hadir
              </p>
            </article>

            <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-2">
              <div className="flex justify-between text-body-sm">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Kepatuhan SPP
                </span>
                <strong className="tabular-nums text-light-primary-container">{sppLunasPct}%</strong>
              </div>
              <div className="w-full h-2.5 rounded-full bg-light-surface-container-high overflow-hidden flex">
                <div className="h-full bg-success" style={{ width: `${sppLunasPct}%` }} />
                <div className="h-full bg-warning" style={{ width: `${sppTunggakanPct}%` }} />
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                {summary?.totalSantriLunas ?? 0} lunas • {summary?.totalSantriTunggakan ?? 0} tunggakan
              </p>
            </article>

            <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-2">
              <div className="flex justify-between text-body-sm">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Konversi PPDB
                </span>
                <strong className="tabular-nums text-info">{ppdbDiterimaPct}%</strong>
              </div>
              <div className="w-full h-2.5 rounded-full bg-light-surface-container-high overflow-hidden flex">
                <div className="h-full bg-info" style={{ width: `${ppdbDiterimaPct - ppdbDaftarUlangPct}%` }} />
                <div className="h-full bg-light-primary-container" style={{ width: `${ppdbDaftarUlangPct}%` }} />
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                {summary?.ppdbDiterima ?? 0} diterima dari {summary?.ppdbTotal ?? 0} pendaftar
              </p>
            </article>

            <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-2">
              <div className="flex justify-between text-body-sm">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Penyelesaian Pembinaan
                </span>
                <strong className="tabular-nums text-warning">{pembinaanDonePct}%</strong>
              </div>
              <div className="w-full h-2.5 rounded-full bg-light-surface-container-high overflow-hidden">
                <div
                  className="h-full rounded-full bg-warning transition-all"
                  style={{ width: `${pembinaanDonePct}%` }}
                />
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                {summary?.pelanggaranSelesai ?? 0} / {summary?.pelanggaranTotal ?? 0} selesai dibina
              </p>
            </article>
          </section>

          {/* Middle Row: Top 5 Tahfidz & Recent Setoran */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
            <article className="lg:col-span-5 bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-3">
              <header className="flex items-center justify-between">
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  Top 5 Capaian Hafalan
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('/tahfidz')}
                  className="font-label text-label-sm text-light-primary-container hover:underline"
                >
                  Lihat Tahfidz
                </button>
              </header>
              <ul className="flex flex-col gap-3">
                {topSantri.map((s, idx) => {
                  const pct = Math.min(100, Math.round((s.hafalanHalaman / 604) * 100));
                  return (
                    <li key={s.id} className="flex flex-col gap-1">
                      <div className="flex items-center justify-between text-body-sm">
                        <span className="font-title truncate">
                          {idx + 1}. {s.nama}{' '}
                          <span className="text-light-on-surface-variant font-normal">
                            ({s.kelas})
                          </span>
                        </span>
                        <span className="font-label text-label-sm text-light-primary-container tabular-nums shrink-0">
                          {s.hafalanHalaman} hal • {s.juzSelesai} juz
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                        <div
                          className="h-full rounded-full bg-light-primary-container"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </article>

            <article className="lg:col-span-7 bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-3">
              <header className="flex items-center justify-between">
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  Setoran Tahfidz Terbaru
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('/tahfidz/monitoring')}
                  className="font-label text-label-sm text-light-primary-container hover:underline"
                >
                  Semua setoran
                </button>
              </header>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-body-sm">
                  <thead>
                    <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-label-sm">
                      <th className="py-2 pr-3">Santri</th>
                      <th className="py-2 pr-3">Juz / Surah</th>
                      <th className="py-2 pr-3">Jenis</th>
                      <th className="py-2 text-right">Predikat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant">
                    {recentSetoran.map((st) => (
                      <tr key={st.id}>
                        <td className="py-2 pr-3 font-title whitespace-nowrap">{st.santriNama}</td>
                        <td className="py-2 pr-3">{st.juzSurah}</td>
                        <td className="py-2 pr-3">
                          <span
                            className={`px-2 py-0.5 rounded-full font-label text-label-sm ${
                              st.jenis === 'Ziyadah'
                                ? 'bg-success-container text-on-success-container'
                                : 'bg-info-container text-on-info-container'
                            }`}
                          >
                            {st.jenis}
                          </span>
                        </td>
                        <td className="py-2 text-right font-label text-label-sm whitespace-nowrap">
                          {st.predikat}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          </section>

          {/* Bottom Row: Shortcuts & Announcements */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
            <article className="lg:col-span-5 bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Akses Cepat Modul
              </h2>
              <div className="grid grid-cols-2 gap-gutter-sm">
                {[
                  { label: 'Master Data', icon: 'database', path: '/admin/master-data' },
                  { label: 'Akademik', icon: 'school', path: '/akademik' },
                  { label: 'Tahfidz', icon: 'menu_book', path: '/tahfidz' },
                  { label: 'Kesantrian', icon: 'verified_user', path: '/kesantrian' },
                  { label: 'Keuangan', icon: 'payments', path: '/keuangan' },
                  { label: 'PPDB Online', icon: 'how_to_reg', path: '/ppdb' },
                  { label: 'Manajemen User', icon: 'manage_accounts', path: '/pengaturan' },
                  { label: 'Pusat Laporan', icon: 'assessment', path: '/laporan' },
                ].map((sc) => (
                  <button
                    key={sc.path}
                    type="button"
                    onClick={() => navigate(sc.path)}
                    className="p-3 rounded-md border border-light-outline-variant bg-light-surface-container-low hover:border-light-primary-container flex items-center gap-2 text-left transition-colors"
                  >
                    <span className="material-symbols-outlined text-[20px] text-light-primary-container">
                      {sc.icon}
                    </span>
                    <span className="font-label text-label-md text-light-on-surface truncate">
                      {sc.label}
                    </span>
                  </button>
                ))}
              </div>
            </article>

            <article className="lg:col-span-7 bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
              <header className="flex items-center justify-between">
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  Pengumuman Terbaru
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('/komunikasi')}
                  className="font-label text-label-sm text-light-primary-container hover:underline"
                >
                  Kelola semua
                </button>
              </header>
              {pengumuman.length === 0 ? (
                <p className="font-body text-body-sm text-light-on-surface-variant py-6 text-center">
                  Belum ada pengumuman yang diterbitkan.
                </p>
              ) : (
                <ul className="divide-y divide-light-outline-variant">
                  {pengumuman.slice(0, 4).map((pg) => (
                    <li key={pg.id} className="py-3 flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="font-title text-title-md text-light-on-surface">{pg.judul}</p>
                        <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                          {pg.isi}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                          {pg.tanggal}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${badgeForKategori(
                            pg.kategori
                          )}`}
                        >
                          {pg.kategori}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          </section>
        </>
      )}
    </AppShell>
  );
};
