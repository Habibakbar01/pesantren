import React, { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { getAdminNavItems } from '../components/adminNav';
import { useSiap } from '../context/SiapContext';

const CHART_DATASETS = {
  '7d': {
    label: '7 Hari Terakhir',
    dates: ['17 Mei', '18 Mei', '19 Mei', '20 Mei', '21 Mei', '22 Mei', '23 Mei'],
    login: [82, 64, 52, 66, 40, 58, 36],
    presensi: [108, 96, 86, 102, 78, 88, 68],
    hafalan: [134, 126, 120, 128, 114, 122, 110],
    pembayaran: [152, 146, 140, 148, 145, 150, 142],
  },
  '30d': {
    label: '30 Hari Terakhir',
    dates: ['Mgg 1', 'Mgg 2', 'Mgg 3', 'Mgg 4', 'Mgg 5', 'Mgg 6', 'Saat Ini'],
    login: [90, 74, 62, 54, 48, 42, 34],
    presensi: [112, 104, 94, 88, 82, 76, 64],
    hafalan: [138, 130, 122, 118, 112, 106, 98],
    pembayaran: [150, 140, 132, 138, 144, 136, 128],
  },
};

export const AdminDashboardScreen: React.FC = () => {
  const { navigate, pengumumanList, santriList, setoranList, transaksiList } = useSiap();
  const [range, setRange] = useState<'7d' | '30d'>('7d');

  const dataset = CHART_DATASETS[range];
  const xCoords = [55, 135, 215, 295, 375, 455, 525];

  const toPoints = (ys: number[]) =>
    ys.map((y, idx) => `${xCoords[idx]},${y}`).join(' ');

  const totalSantri = 354 + santriList.length;
  const totalHafalan = 28450 + Math.max(0, setoranList.length - 5) * 3;
  const lunasCount = 208 + transaksiList.filter((t) => t.status === 'Lunas').length;

  const badgeCategoryStyle = (kat: string) => {
    switch (kat) {
      case 'Umum':
        return 'bg-success-container text-on-success-container';
      case 'Tahfidz':
        return 'bg-violet-container text-on-violet-container';
      case 'Keuangan':
        return 'bg-warning-container text-on-warning-container';
      default:
        return 'bg-info-container text-on-info-container';
    }
  };

  const iconCategoryStyle = (kat: string) => {
    switch (kat) {
      case 'Umum':
        return { cls: 'bg-success-container text-on-success-container', icon: 'event_note' };
      case 'Tahfidz':
        return { cls: 'bg-violet-container text-on-violet-container', icon: 'menu_book' };
      case 'Keuangan':
        return { cls: 'bg-warning-container text-on-warning-container', icon: 'payments' };
      default:
        return { cls: 'bg-info-container text-on-info-container', icon: 'celebration' };
    }
  };

  return (
    <AppShell
      profileName="Administrator"
      profileSubtitle="Super Admin"
      profileIcon="person"
      showActiveDot
      navItems={getAdminNavItems('admin-dashboard', navigate)}
      navLabel="Menu Utama"
      bottomBoxTitle="Tahun Ajaran"
      bottomBoxValue="2025/2026"
      bottomBoxExpandable
      headerTitle="Dashboard Administrator"
      headerSubtitle="Sistem Informasi Akademik & Pesantren Terpadu (SIAP-Padu)"
      showDateAndNotif
      headerActions={
        <button
          type="button"
          onClick={() => navigate('admin-analitik')}
          className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-surface border border-light-outline-variant text-light-primary-container font-label text-label-md hover:bg-light-surface-container-low whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">insights</span>
          <span>Dashboard Analitik</span>
        </button>
      }
    >
      {/* Welcome Banner */}
      <section className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md">
          <div className="w-12 h-12 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[24px]">mosque</span>
          </div>
          <div>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Assalamu'alaikum, Administrator
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Selamat datang di Sistem Informasi Akademik &amp; Pesantren Terpadu Pesantren Tahfizh Al-Qur'an Misbahunnur
            </p>
          </div>
        </div>
        <div className="text-right max-w-md">
          <p className="font-body text-body-sm italic text-light-on-surface-variant">
            “Dan demikian (pula) Kami telah menjadikan kamu (umat Islam), umat yang adil dan pilihan...”
          </p>
          <p className="font-label text-label-sm text-light-primary-container">
            (QS. Al-Baqarah: 143)
          </p>
        </div>
      </section>

      {/* 6 KPI Summary Cards */}
      <section
        aria-label="Ringkasan Statistik"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch"
      >
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-10 h-10 rounded-full bg-success-container text-on-success-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">groups</span>
            </span>
            <span className="font-label text-label-md text-light-on-surface-variant">
              Statistik Santri
            </span>
          </div>
          <div>
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {totalSantri}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant">Total Santri</p>
          </div>
          <p className="font-label text-label-sm text-success tabular-nums">↑ 12 dari bulan lalu</p>
        </article>

        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-10 h-10 rounded-full bg-info-container text-on-info-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">co_present</span>
            </span>
            <span className="font-label text-label-md text-light-on-surface-variant">
              Statistik Guru
            </span>
          </div>
          <div>
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">45</p>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Total Guru/Ustadz
            </p>
          </div>
          <p className="font-label text-label-sm text-success tabular-nums">↑ 2 dari bulan lalu</p>
        </article>

        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-10 h-10 rounded-full bg-warning-container text-on-warning-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">monetization_on</span>
            </span>
            <span className="font-label text-label-md text-light-on-surface-variant">
              Statistik Pembayaran
            </span>
          </div>
          <div>
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              Rp 535.250.000
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Total Pemasukan
            </p>
          </div>
          <p className="font-label text-label-sm text-success tabular-nums">
            ↑ 8.5% dari bulan lalu
          </p>
        </article>

        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-10 h-10 rounded-full bg-violet-container text-on-violet-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">menu_book</span>
            </span>
            <span className="font-label text-label-md text-light-on-surface-variant">
              Statistik Tahfidz
            </span>
          </div>
          <div>
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {totalHafalan.toLocaleString('id-ID')}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Total Hafalan (Halaman)
            </p>
          </div>
          <p className="font-label text-label-sm text-success tabular-nums">
            ↑ 15.3% dari bulan lalu
          </p>
        </article>

        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-10 h-10 rounded-full bg-info-container text-on-info-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">how_to_reg</span>
            </span>
            <span className="font-label text-label-md text-light-on-surface-variant">
              Statistik Kehadiran
            </span>
          </div>
          <div>
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              92.6%
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Rata-rata Kehadiran
            </p>
          </div>
          <p className="font-label text-label-sm text-success tabular-nums">
            ↑ 3.7% dari bulan lalu
          </p>
        </article>

        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-10 h-10 rounded-full bg-success-container text-on-success-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">verified</span>
            </span>
            <span className="font-label text-label-md text-light-on-surface-variant">
              Pengguna Aktif
            </span>
          </div>
          <div>
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">324</p>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Pengguna Aktif Hari Ini
            </p>
          </div>
          <p className="font-label text-label-sm text-success tabular-nums">↑ 18 dari kemarin</p>
        </article>
      </section>

      {/* Middle Row: Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch">
        {/* Activity Line Chart (6 cols) */}
        <article className="lg:col-span-6 bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-md h-full">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h3 className="font-headline text-headline-sm text-light-on-surface">
              Grafik Aktivitas Pesantren
            </h3>
            <select
              value={range}
              onChange={(e) => setRange(e.target.value as '7d' | '30d')}
              aria-label="Pilih rentang waktu grafik"
              className="px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface text-light-on-surface-variant font-body text-body-sm"
            >
              <option value="7d">7 Hari Terakhir</option>
              <option value="30d">30 Hari Terakhir</option>
            </select>
          </header>

          <div className="w-full">
            <svg
              viewBox="0 0 560 190"
              className="w-full h-44"
              role="img"
              aria-label={`Grafik aktivitas pesantren ${dataset.label}`}
            >
              <line x1="40" y1="20" x2="540" y2="20" stroke="#DCE3DD" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="40" y1="55" x2="540" y2="55" stroke="#DCE3DD" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="40" y1="90" x2="540" y2="90" stroke="#DCE3DD" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="40" y1="125" x2="540" y2="125" stroke="#DCE3DD" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="40" y1="160" x2="540" y2="160" stroke="#BFC9BF" strokeWidth="1" />

              <text x="32" y="24" textAnchor="end" fontSize="10" fill="#707971">500</text>
              <text x="32" y="59" textAnchor="end" fontSize="10" fill="#707971">400</text>
              <text x="32" y="94" textAnchor="end" fontSize="10" fill="#707971">300</text>
              <text x="32" y="129" textAnchor="end" fontSize="10" fill="#707971">200</text>
              <text x="32" y="164" textAnchor="end" fontSize="10" fill="#707971">0</text>

              {dataset.dates.map((d, i) => (
                <text key={d} x={xCoords[i]} y="178" textAnchor="middle" fontSize="10" fill="#707971">
                  {d}
                </text>
              ))}

              <polyline fill="none" stroke="#157347" strokeWidth="2.5" points={toPoints(dataset.login)} />
              {dataset.login.map((y, i) => (
                <circle key={`l-${i}`} cx={xCoords[i]} cy={y} r="3.5" fill="#157347" />
              ))}

              <polyline fill="none" stroke="#1D6FA5" strokeWidth="2.5" points={toPoints(dataset.presensi)} />
              {dataset.presensi.map((y, i) => (
                <circle key={`p-${i}`} cx={xCoords[i]} cy={y} r="3.5" fill="#1D6FA5" />
              ))}

              <polyline fill="none" stroke="#6D28D9" strokeWidth="2" points={toPoints(dataset.hafalan)} />
              {dataset.hafalan.map((y, i) => (
                <circle key={`h-${i}`} cx={xCoords[i]} cy={y} r="3" fill="#6D28D9" />
              ))}

              <polyline fill="none" stroke="#B45309" strokeWidth="2" points={toPoints(dataset.pembayaran)} />
              {dataset.pembayaran.map((y, i) => (
                <circle key={`b-${i}`} cx={xCoords[i]} cy={y} r="3" fill="#B45309" />
              ))}
            </svg>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-gutter-md pt-1">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-success" />
              <span className="font-body text-body-sm text-light-on-surface-variant">Login Pengguna</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-info" />
              <span className="font-body text-body-sm text-light-on-surface-variant">Presensi</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-violet" />
              <span className="font-body text-body-sm text-light-on-surface-variant">Setoran Hafalan</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-warning" />
              <span className="font-body text-body-sm text-light-on-surface-variant">Pembayaran</span>
            </span>
          </div>
        </article>

        {/* Ringkasan Tahfidz Donut Card (3 cols) */}
        <article className="lg:col-span-3 bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-md h-full">
          <header>
            <h3 className="font-headline text-headline-sm text-light-on-surface">
              Ringkasan Tahfidz
            </h3>
          </header>

          <div className="flex flex-col items-center gap-gutter-md">
            <svg viewBox="0 0 120 120" className="w-28 h-28 shrink-0" role="img" aria-label="Distribusi capaian juz santri">
              <circle cx="60" cy="60" r="44" fill="none" stroke="#ECEFE9" strokeWidth="18" />
              <circle cx="60" cy="60" r="44" fill="none" stroke="#1D6FA5" strokeWidth="18" strokeDasharray="111 276" strokeDashoffset="0" transform="rotate(-90 60 60)" />
              <circle cx="60" cy="60" r="44" fill="none" stroke="#B45309" strokeWidth="18" strokeDasharray="84 276" strokeDashoffset="-111" transform="rotate(-90 60 60)" />
              <circle cx="60" cy="60" r="44" fill="none" stroke="#6D28D9" strokeWidth="18" strokeDasharray="52 276" strokeDashoffset="-195" transform="rotate(-90 60 60)" />
              <circle cx="60" cy="60" r="44" fill="none" stroke="#157347" strokeWidth="18" strokeDasharray="29 276" strokeDashoffset="-247" transform="rotate(-90 60 60)" />
              <text x="60" y="54" textAnchor="middle" fontSize="10" fill="#707971">Total</text>
              <text x="60" y="70" textAnchor="middle" fontSize="16" fontWeight="700" fill="#191D19">
                {totalSantri}
              </text>
            </svg>

            <ul className="w-full flex flex-col gap-1.5">
              <li className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-success" />
                  <span className="font-body text-body-sm text-light-on-surface">30 Juz</span>
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">12 santri</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-light-primary-container" />
                  <span className="font-body text-body-sm text-light-on-surface">20-29 Juz</span>
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">25 santri</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-violet" />
                  <span className="font-body text-body-sm text-light-on-surface">10-19 Juz</span>
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">68 santri</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-warning" />
                  <span className="font-body text-body-sm text-light-on-surface">5-9 Juz</span>
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">110 santri</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-info" />
                  <span className="font-body text-body-sm text-light-on-surface">&lt; 5 Juz</span>
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">145 santri</span>
              </li>
            </ul>
          </div>

          <footer className="pt-gutter-sm border-t border-light-outline-variant">
            <button
              type="button"
              onClick={() => navigate('modul-tahfidz')}
              className="inline-flex items-center gap-1 font-label text-label-md text-light-primary-container hover:underline"
            >
              <span>Lihat Detail Tahfidz</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
          </footer>
        </article>

        {/* Status Pembayaran Donut Card (3 cols) */}
        <article className="lg:col-span-3 bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-md h-full">
          <header className="flex items-baseline justify-between gap-gutter-xs">
            <h3 className="font-title text-title-md text-light-on-surface">Status Pembayaran</h3>
            <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums shrink-0">
              Mei 2025
            </span>
          </header>

          <div className="flex flex-col items-center gap-gutter-md">
            <svg viewBox="0 0 120 120" className="w-28 h-28 shrink-0" role="img" aria-label="Status pembayaran SPP bulan Mei 2025">
              <circle cx="60" cy="60" r="44" fill="none" stroke="#ECEFE9" strokeWidth="18" />
              <circle cx="60" cy="60" r="44" fill="none" stroke="#157347" strokeWidth="18" strokeDasharray="161 276" strokeDashoffset="0" transform="rotate(-90 60 60)" />
              <circle cx="60" cy="60" r="44" fill="none" stroke="#B45309" strokeWidth="18" strokeDasharray="75 276" strokeDashoffset="-161" transform="rotate(-90 60 60)" />
              <circle cx="60" cy="60" r="44" fill="none" stroke="#BA1A1A" strokeWidth="18" strokeDasharray="40 276" strokeDashoffset="-236" transform="rotate(-90 60 60)" />
              <text x="60" y="56" textAnchor="middle" fontSize="14" fontWeight="700" fill="#157347">58.3%</text>
              <text x="60" y="70" textAnchor="middle" fontSize="10" fill="#707971">Lunas</text>
            </svg>

            <ul className="w-full flex flex-col gap-gutter-sm">
              <li className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-success" />
                  <span className="font-label text-label-md text-light-on-surface">Lunas</span>
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  {lunasCount} (58.3%)
                </span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-warning" />
                  <span className="font-label text-label-md text-light-on-surface">Tunggakan</span>
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  98 (27.2%)
                </span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-danger" />
                  <span className="font-label text-label-md text-light-on-surface">Belum Bayar</span>
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  52 (14.5%)
                </span>
              </li>
            </ul>
          </div>

          <footer className="pt-gutter-sm border-t border-light-outline-variant">
            <button
              type="button"
              onClick={() => navigate('modul-keuangan')}
              className="inline-flex items-center gap-1 font-label text-label-md text-light-primary-container hover:underline"
            >
              <span>Lihat Detail Pembayaran</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
          </footer>
        </article>
      </section>

      {/* Bottom Row: Shortcut Menu & Pengumuman Terbaru */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch">
        {/* Shortcut Menu (5 cols) */}
        <article className="lg:col-span-5 bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md h-full">
          <header>
            <h3 className="font-headline text-headline-sm text-light-on-surface">Shortcut Menu</h3>
          </header>

          <div className="grid grid-cols-2 gap-gutter-sm">
            {[
              { label: 'Kelola Santri', icon: 'groups', bg: 'bg-success-container text-on-success-container', action: () => navigate('master-data', 'santri') },
              { label: 'Jadwal Pelajaran', icon: 'calendar_month', bg: 'bg-info-container text-on-info-container', action: () => navigate('modul-akademik', 'jadwal') },
              { label: 'Presensi Santri', icon: 'task_alt', bg: 'bg-success-container text-on-success-container', action: () => navigate('modul-akademik', 'presensi') },
              { label: 'Input Nilai', icon: 'edit_note', bg: 'bg-violet-container text-on-violet-container', action: () => navigate('modul-akademik', 'nilai') },
              { label: 'Setoran Hafalan', icon: 'menu_book', bg: 'bg-success-container text-on-success-container', action: () => navigate('modul-tahfidz', 'input-setoran') },
              { label: 'Tagihan SPP', icon: 'receipt_long', bg: 'bg-warning-container text-on-warning-container', action: () => navigate('modul-keuangan', 'tagihan') },
              { label: 'Laporan Keuangan', icon: 'bar_chart', bg: 'bg-success-container text-on-success-container', action: () => navigate('pusat-laporan') },
              { label: 'User Management', icon: 'manage_accounts', bg: 'bg-violet-container text-on-violet-container', action: () => navigate('pengaturan-sistem') },
            ].map((sc) => (
              <button
                key={sc.label}
                type="button"
                onClick={sc.action}
                className="text-left bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-sm flex items-center gap-gutter-sm hover:border-light-primary-container transition-colors duration-state-change"
              >
                <span className={`w-9 h-9 rounded-full ${sc.bg} flex items-center justify-center shrink-0`}>
                  <span className="material-symbols-outlined text-[18px]">{sc.icon}</span>
                </span>
                <span className="font-label text-label-sm text-light-on-surface">{sc.label}</span>
              </button>
            ))}
          </div>
        </article>

        {/* Pengumuman Terbaru (7 cols) */}
        <article className="lg:col-span-7 bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md h-full">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h3 className="font-headline text-headline-sm text-light-on-surface">
              Pengumuman Terbaru
            </h3>
            <button
              type="button"
              onClick={() => navigate('modul-komunikasi')}
              className="inline-flex items-center gap-1 font-label text-label-md text-light-primary-container hover:underline"
            >
              <span>Lihat Semua</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
          </header>

          <ul className="divide-y divide-light-outline-variant">
            {pengumumanList.slice(0, 4).map((pg) => {
              const ic = iconCategoryStyle(pg.kategori);
              return (
                <li
                  key={pg.id}
                  className="py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-gutter-md"
                >
                  <div className="flex items-start gap-gutter-sm">
                    <span
                      className={`w-8 h-8 rounded ${ic.cls} flex items-center justify-center shrink-0 mt-0.5`}
                    >
                      <span className="material-symbols-outlined text-[18px]">{ic.icon}</span>
                    </span>
                    <div>
                      <p className="font-title text-title-md text-light-on-surface">{pg.judul}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {pg.isi}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-gutter-sm shrink-0">
                    <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                      {pg.tanggal}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${badgeCategoryStyle(pg.kategori)}`}
                    >
                      {pg.kategori}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </article>
      </section>
    </AppShell>
  );
};
