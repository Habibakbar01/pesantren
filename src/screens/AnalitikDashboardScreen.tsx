import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell, SidebarNavItem } from '../components/AppShell';
import { ErrorBanner, LoadingState } from '../components/ui/DataFeedback';
import { useSiap } from '../context/SiapContext';
import { extractErrorMessage, formatRupiah } from '../lib/constants';
import { fetchDashboardSummaryDirect } from '../services/pesantrenService';
import { DashboardSummary } from '../types';
import { downloadCsvFile } from '../utils/exportLocal';

export const AnalitikDashboardScreen: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useSiap();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setSummary(await fetchDashboardSummaryDirect());
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const navItems: SidebarNavItem[] = [
    { id: 'analitik', label: 'Dashboard Analitik', icon: 'insights', active: true, onClick: () => navigate('/admin/analitik') },
    { id: 'akademik', label: 'Laporan Akademik', icon: 'school', onClick: () => navigate('/akademik') },
    { id: 'tahfidz', label: 'Laporan Tahfidz', icon: 'menu_book', onClick: () => navigate('/tahfidz') },
    { id: 'pembayaran', label: 'Laporan Pembayaran', icon: 'payments', onClick: () => navigate('/keuangan') },
    { id: 'sdm-ppdb', label: 'Laporan SDM & PPDB', icon: 'badge', onClick: () => navigate('/ppdb') },
  ];

  const handleDownloadExecutive = () => {
    if (!summary) return;
    downloadCsvFile(
      'Laporan_Eksekutif_SIAP-Padu_Misbahunnur',
      ['Kategori', 'Metrik', 'Nilai'],
      [
        ['Santri & Guru', 'Total Santri Aktif', summary.totalSantri],
        ['Santri & Guru', 'Total Pegawai', summary.totalPegawai],
        ['Tahfidz', 'Total Halaman Hafalan', summary.totalHafalanHalaman],
        ['Tahfidz', 'Total Setoran', summary.totalSetoran],
        ['Tahfidz', 'Rata-rata Nilai', summary.avgNilaiTahfidz],
        ['Presensi', 'Kehadiran Hari Ini (%)', summary.presensiPersen],
        ['PPDB', 'Total Pendaftar', summary.ppdbTotal],
        ['PPDB', 'Diterima', summary.ppdbDiterima],
        ['Keuangan', 'Pemasukan Lunas (Rp)', summary.totalPemasukanLunas],
        ['Keuangan', 'Tunggakan Belum Lunas (Rp)', summary.totalTunggakanNominal],
      ]
    );
    showToast('Laporan Eksekutif berhasil diunduh (.csv).');
  };

  return (
    <AppShell
      profileName="Pimpinan / Eksekutif"
      profileSubtitle="Analitik & Laporan"
      profileIcon="analytics"
      navItems={navItems}
      navLabel="Menu Analitik"
      bottomBoxTitle="Tahun Ajaran"
      bottomBoxValue="2024/2025 Genap"
      showBackToAdmin
      headerTitle="Dashboard Analitik & Laporan Eksekutif"
      headerSubtitle="Ringkasan lintas modul berbasis data real-time PostgreSQL"
      headerActions={
        <button
          type="button"
          disabled={!summary}
          onClick={handleDownloadExecutive}
          className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">download</span>
          <span>Unduh Laporan Eksekutif</span>
        </button>
      }
    >
      {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}
      {loading && !summary ? (
        <LoadingState />
      ) : (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
          <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Santri &amp; Guru Aktif
            </span>
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {summary?.totalSantri ?? 0} Santri • {summary?.totalPegawai ?? 0} SDM
            </p>
            <p className="font-body text-body-sm text-success">
              Rasio 1 :{' '}
              {summary && summary.totalPegawai > 0
                ? Math.round((summary.totalSantri / summary.totalPegawai) * 10) / 10
                : 0}
            </p>
          </article>

          <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Capaian Tahfidz Kolektif
            </span>
            <p className="font-headline text-headline-lg text-light-primary-container tabular-nums">
              {(summary?.totalHafalanHalaman ?? 0).toLocaleString('id-ID')} Halaman
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Rata-rata nilai setoran {summary?.avgNilaiTahfidz ?? 0}
            </p>
          </article>

          <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm">
            <span className="font-label text-label-md text-light-on-surface-variant">
              PPDB Tahun Berjalan
            </span>
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {summary?.ppdbTotal ?? 0} Pendaftar
            </p>
            <p className="font-body text-body-sm text-success">
              {summary?.ppdbDaftarUlang ?? 0} sudah daftar ulang
            </p>
          </article>

          <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Total Pemasukan Lunas
            </span>
            <p className="font-headline text-headline-lg text-success tabular-nums">
              {formatRupiah(summary?.totalPemasukanLunas ?? 0)}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {summary?.totalSantriLunas ?? 0} santri berstatus Lunas
            </p>
          </article>

          <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Kehadiran Hari Ini
            </span>
            <p className="font-headline text-headline-lg text-info tabular-nums">
              {summary?.presensiPersen ?? 0}%
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {summary?.presensiHadirHariIni ?? 0} hadir dari {summary?.presensiHariIniTotal ?? 0} presensi
            </p>
          </article>

          <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Kesantrian &amp; Pembinaan
            </span>
            <p className="font-headline text-headline-lg text-warning tabular-nums">
              {summary?.pelanggaranSelesai ?? 0} / {summary?.pelanggaranTotal ?? 0}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Catatan pembinaan telah selesai
            </p>
          </article>
        </section>
      )}
    </AppShell>
  );
};
