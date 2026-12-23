import React, { useState } from 'react';
import { AppShell, SidebarNavItem } from '../components/AppShell';
import { useSiap } from '../context/SiapContext';

export const GuruDashboardScreen: React.FC = () => {
  const { navigate, santriList, setoranList, addSetoran } = useSiap();
  const [selectedSantri, setSelectedSantri] = useState(
    santriList[0] ? `${santriList[0].nama} — ${santriList[0].kelas}` : 'Ahmad Fauzan — XI IPA 1'
  );
  const [juzSurah, setJuzSurah] = useState('Juz 29 • Al-Mulk');
  const [predikat, setPredikat] = useState('Mumtaz (A)');

  const navItems: SidebarNavItem[] = [
    {
      id: 'guru-home',
      label: 'Dashboard Guru',
      icon: 'home',
      active: true,
      onClick: () => navigate('guru-dashboard'),
    },
    {
      id: 'jadwal-mengajar',
      label: 'Jadwal Mengajar',
      icon: 'calendar_month',
      onClick: () => navigate('modul-akademik', 'jadwal'),
    },
    {
      id: 'jadwal-tahfidz',
      label: 'Jadwal Tahfidz',
      icon: 'menu_book',
      onClick: () => navigate('modul-tahfidz', 'dashboard'),
    },
    {
      id: 'presensi-hari-ini',
      label: 'Presensi Hari Ini',
      icon: 'how_to_reg',
      onClick: () => navigate('modul-akademik', 'presensi'),
    },
    {
      id: 'input-nilai',
      label: 'Input Nilai',
      icon: 'grading',
      onClick: () => navigate('modul-akademik', 'nilai'),
    },
    {
      id: 'input-hafalan',
      label: 'Input Hafalan',
      icon: 'add_task',
      onClick: () => navigate('modul-tahfidz', 'input-setoran'),
    },
  ];

  const handleQuickSetoran = (e: React.FormEvent) => {
    e.preventDefault();
    const [nama, kelas = 'XI IPA 1'] = selectedSantri.split(' — ');
    const nilai =
      predikat.includes('Mumtaz') ? 97 : predikat.includes('Jayyid Jiddan') ? 91 : 85;
    addSetoran({
      santriNama: nama.trim(),
      kelas: kelas.trim(),
      juzSurah: juzSurah.trim() || 'Juz 29 • Al-Mulk',
      jenis: 'Ziyadah',
      halaman: 2,
      predikat,
      nilai,
      ustadz: 'Ust. H. Ahmad Syafiq',
      tanggal: '23 Mei 2025',
    });
  };

  const setoranHariIniCount = 14 + Math.max(0, setoranList.length - 5);

  return (
    <AppShell
      profileName="Ust. H. Ahmad Syafiq"
      profileSubtitle="Guru & Pembina Tahfidz"
      profileIcon="co_present"
      navItems={navItems}
      navLabel="Menu Guru"
      bottomBoxTitle="Halaqah Binaan"
      bottomBoxValue="18 Santri Aktif"
      headerTitle="Dashboard Guru / Ustadz"
      headerSubtitle="Assalamu'alaikum, Ust. H. Ahmad Syafiq — Jadwal mengajar, halaqah tahfidz, presensi, dan input nilai"
      headerActions={
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => navigate('modul-akademik', 'presensi')}
            className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-surface border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">fact_check</span>
            <span>Isi Presensi Kelas</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('modul-tahfidz', 'input-setoran')}
            className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">add_task</span>
            <span>Input Setoran Hafalan</span>
          </button>
        </div>
      }
    >
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Jadwal Mengajar Hari Ini
          </span>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            3 Sesi
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Tafsir • Tahfidz • Ulumul Qur'an
          </p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Setoran Hafalan Hari Ini
          </span>
          <p className="font-headline text-headline-lg text-light-primary-container tabular-nums">
            {setoranHariIniCount} / 18
          </p>
          <p className="font-body text-body-sm text-success">
            {Math.max(0, 18 - setoranHariIniCount)} santri antre sore
          </p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Presensi Kelas Hari Ini
          </span>
          <p className="font-headline text-headline-lg text-success tabular-nums">96,4%</p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            27 hadir • 1 izin
          </p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Input Nilai UAS
          </span>
          <p className="font-headline text-headline-lg text-warning tabular-nums">2 / 3 Kelas</p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Tenggat 30 Mei 2025
          </p>
        </article>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch">
        {/* Quick Setoran Hafalan Form (5 cols) */}
        <article className="lg:col-span-5 bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
          <header>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Input Cepat Setoran Hafalan
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Catat setoran ziyadah atau murajaah santri binaan
            </p>
          </header>
          <form onSubmit={handleQuickSetoran} className="flex flex-col gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">Pilih Santri</span>
              <select
                value={selectedSantri}
                onChange={(e) => setSelectedSantri(e.target.value)}
                className="rounded border border-light-outline-variant bg-light-surface text-body-md text-light-on-surface px-3 py-2"
              >
                {santriList.map((s) => (
                  <option key={s.id} value={`${s.nama} — ${s.kelas}`}>
                    {s.nama} — {s.kelas}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-gutter-sm">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">Juz / Surah</span>
                <input
                  type="text"
                  value={juzSurah}
                  onChange={(e) => setJuzSurah(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface text-body-md px-3 py-2"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">Predikat</span>
                <select
                  value={predikat}
                  onChange={(e) => setPredikat(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface text-body-md px-3 py-2"
                >
                  <option>Mumtaz (A)</option>
                  <option>Jayyid Jiddan (B+)</option>
                  <option>Jayyid (B)</option>
                </select>
              </label>
            </div>
            <button
              type="submit"
              className="mt-2 w-full py-2.5 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-lg hover:bg-light-primary transition-colors"
            >
              Simpan Setoran Hafalan
            </button>
          </form>
        </article>

        {/* Jadwal Mengajar & Halaqah (7 cols) */}
        <article className="lg:col-span-7 bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Jadwal Mengajar &amp; Halaqah Hari Ini
            </h2>
            <button
              type="button"
              onClick={() => navigate('modul-akademik', 'jadwal')}
              className="font-label text-label-md text-light-primary-container hover:underline"
            >
              Lihat Jadwal Lengkap
            </button>
          </header>
          <ul className="divide-y divide-light-outline-variant">
            <li className="py-2.5 first:pt-0 flex items-center justify-between gap-2">
              <div>
                <p className="font-title text-title-md">Halaqah Tahfidz Pagi (18 Santri)</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Masjid Utama • 05:30 – 06:45
                </p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm shrink-0">
                Selesai
              </span>
            </li>
            <li className="py-2.5 flex items-center justify-between gap-2">
              <div>
                <p className="font-title text-title-md">Tafsir Al-Qur'an — Kelas XI IPA 1</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  R. Khadijah 02 • 07:30 – 09:00
                </p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-info-container text-on-info-container font-label text-label-sm shrink-0">
                Berlangsung
              </span>
            </li>
            <li className="py-2.5 last:pb-0 flex items-center justify-between gap-2">
              <div>
                <p className="font-title text-title-md">Ulumul Qur'an — Kelas X IPA 1</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  R. Ibnu Sina 03 • 13:30 – 15:00
                </p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container-high text-light-on-surface-variant font-label text-label-sm shrink-0">
                Terjadwal
              </span>
            </li>
          </ul>
        </article>
      </section>
    </AppShell>
  );
};
