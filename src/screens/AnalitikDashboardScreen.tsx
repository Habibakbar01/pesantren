import React from 'react';
import { AppShell, SidebarNavItem } from '../components/AppShell';
import { useSiap } from '../context/SiapContext';

export const AnalitikDashboardScreen: React.FC = () => {
  const { navigate, showToast, santriList, ppdbList } = useSiap();

  const navItems: SidebarNavItem[] = [
    {
      id: 'analitik',
      label: 'Dashboard Analitik',
      icon: 'insights',
      active: true,
      onClick: () => navigate('admin-analitik'),
    },
    {
      id: 'akademik',
      label: 'Laporan Akademik',
      icon: 'school',
      onClick: () => navigate('modul-akademik'),
    },
    {
      id: 'tahfidz',
      label: 'Laporan Tahfidz',
      icon: 'menu_book',
      onClick: () => navigate('modul-tahfidz'),
    },
    {
      id: 'pembayaran',
      label: 'Laporan Pembayaran',
      icon: 'payments',
      onClick: () => navigate('modul-keuangan'),
    },
    {
      id: 'sdm-ppdb',
      label: 'Laporan SDM & PPDB',
      icon: 'badge',
      onClick: () => navigate('modul-ppdb'),
    },
  ];

  const handleDownloadExecutive = () => {
    const csv = [
      'Kategori,Metrik,Nilai,Keterangan',
      `Santri & Guru,Santri Aktif,${354 + santriList.length},Rasio 1:8 ideal`,
      'Tahfidz,Capaian Kolektif,28450 Halaman,81% dari target tahunan',
      `PPDB 2025/2026,Total Pendaftar,${180 + ppdbList.length},74 sudah daftar ulang`,
      'Keuangan,Total Pemasukan Mei 2025,Rp 535.250.000,Naik 8.5% dari bulan lalu',
      'Kehadiran,Rata-rata Mei 2025,92.6%,Tren naik 6 bulan berturut-turut',
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Laporan_Eksekutif_SIAP-Padu_Misbahunnur.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Laporan Eksekutif berhasil diunduh (CSV).');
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
      headerSubtitle="Ringkasan lintas modul: akademik, tahfidz, kehadiran, keuangan, SDM, dan PPDB"
      headerActions={
        <button
          type="button"
          onClick={handleDownloadExecutive}
          className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">download</span>
          <span>Unduh Laporan Eksekutif</span>
        </button>
      }
    >
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Santri &amp; Guru Aktif
          </span>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {354 + santriList.length} Santri • 45 Guru
          </p>
          <p className="font-body text-body-sm text-success">Rasio 1 : 8 ideal</p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Capaian Tahfidz Kolektif
          </span>
          <p className="font-headline text-headline-lg text-light-primary-container tabular-nums">
            28.450 Halaman
          </p>
          <p className="font-body text-body-sm text-success tabular-nums">
            81% dari target tahunan
          </p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Statistik PPDB 2025/2026
          </span>
          <p className="font-headline text-headline-lg text-info tabular-nums">
            {180 + ppdbList.length} Pendaftar
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
            74 sudah daftar ulang
          </p>
        </article>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md items-stretch">
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
          <header>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Grafik Keuangan (Pemasukan 6 Bulan)
            </h2>
          </header>
          <svg
            viewBox="0 0 480 170"
            className="w-full h-44"
            role="img"
            aria-label="Grafik pemasukan keuangan 6 bulan"
          >
            <line x1="30" y1="140" x2="460" y2="140" stroke="#BFC9BF" strokeWidth="1" />
            <rect x="55" y="65" width="38" height="75" rx="4" fill="#0E5A36" />
            <rect x="125" y="55" width="38" height="85" rx="4" fill="#0E5A36" />
            <rect x="195" y="48" width="38" height="92" rx="4" fill="#0E5A36" />
            <rect x="265" y="58" width="38" height="82" rx="4" fill="#0E5A36" />
            <rect x="335" y="40" width="38" height="100" rx="4" fill="#0E5A36" />
            <rect x="405" y="32" width="38" height="108" rx="4" fill="#157347" />
            <text x="74" y="158" textAnchor="middle" fontSize="10" fill="#707971">Des</text>
            <text x="144" y="158" textAnchor="middle" fontSize="10" fill="#707971">Jan</text>
            <text x="214" y="158" textAnchor="middle" fontSize="10" fill="#707971">Feb</text>
            <text x="284" y="158" textAnchor="middle" fontSize="10" fill="#707971">Mar</text>
            <text x="354" y="158" textAnchor="middle" fontSize="10" fill="#707971">Apr</text>
            <text x="424" y="158" textAnchor="middle" fontSize="10" fill="#707971">Mei</text>
          </svg>
        </article>

        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
          <header>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Grafik Kehadiran Bulanan (%)
            </h2>
          </header>
          <svg
            viewBox="0 0 480 170"
            className="w-full h-44"
            role="img"
            aria-label="Grafik kehadiran bulanan santri dan guru"
          >
            <line x1="30" y1="140" x2="460" y2="140" stroke="#BFC9BF" strokeWidth="1" />
            <polyline
              fill="none"
              stroke="#1D6FA5"
              strokeWidth="3"
              points="65,70 140,62 215,58 290,50 365,42 440,36"
            />
            <circle cx="65" cy="70" r="4" fill="#1D6FA5" />
            <circle cx="140" cy="62" r="4" fill="#1D6FA5" />
            <circle cx="215" cy="58" r="4" fill="#1D6FA5" />
            <circle cx="290" cy="50" r="4" fill="#1D6FA5" />
            <circle cx="365" cy="42" r="4" fill="#1D6FA5" />
            <circle cx="440" cy="36" r="4" fill="#1D6FA5" />
            <text x="65" y="158" textAnchor="middle" fontSize="10" fill="#707971">Des (89%)</text>
            <text x="140" y="158" textAnchor="middle" fontSize="10" fill="#707971">Jan (90%)</text>
            <text x="215" y="158" textAnchor="middle" fontSize="10" fill="#707971">Feb (91%)</text>
            <text x="290" y="158" textAnchor="middle" fontSize="10" fill="#707971">Mar (91.5%)</text>
            <text x="365" y="158" textAnchor="middle" fontSize="10" fill="#707971">Apr (92%)</text>
            <text x="440" y="158" textAnchor="middle" fontSize="10" fill="#707971">Mei (92.6%)</text>
          </svg>
        </article>
      </section>
    </AppShell>
  );
};
