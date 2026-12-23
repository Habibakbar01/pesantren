import React, { useState } from 'react';
import { AppShell, SidebarNavItem } from '../components/AppShell';
import { useSiap } from '../context/SiapContext';
import { downloadCsvFile } from '../utils/exportLocal';

export const DashboardTahfidzScreen: React.FC = () => {
  const { subTab, setSubTab, santriList, setoranList, addSetoran, showToast } = useSiap();
  const [showModal, setShowModal] = useState(false);

  // Setoran form state
  const [santriNama, setSantriNama] = useState(santriList[0]?.nama || 'Ahmad Fauzan');
  const [juzSurah, setJuzSurah] = useState('Juz 29 — QS. Al-Mulk (1–30)');
  const [jenis, setJenis] = useState<'Ziyadah' | 'Murajaah'>('Ziyadah');
  const [halaman, setHalaman] = useState(2);
  const [predikat, setPredikat] = useState('Mumtaz (A)');

  const activeTab =
    subTab === 'target' ||
    subTab === 'input-setoran' ||
    subTab === 'monitoring' ||
    subTab === 'murajaah' ||
    subTab === 'evaluasi'
      ? subTab
      : 'dashboard';

  const navItems: SidebarNavItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard Tahfidz',
      icon: 'menu_book',
      active: activeTab === 'dashboard',
      onClick: () => setSubTab('dashboard'),
    },
    {
      id: 'target',
      label: 'Target Hafalan',
      icon: 'track_changes',
      active: activeTab === 'target',
      onClick: () => setSubTab('target'),
    },
    {
      id: 'input-setoran',
      label: 'Input Setoran',
      icon: 'add_task',
      active: activeTab === 'input-setoran',
      onClick: () => setSubTab('input-setoran'),
    },
    {
      id: 'monitoring',
      label: 'Monitoring Hafalan',
      icon: 'monitoring',
      active: activeTab === 'monitoring',
      onClick: () => setSubTab('monitoring'),
    },
    {
      id: 'murajaah',
      label: 'Murajaah',
      icon: 'autorenew',
      active: activeTab === 'murajaah',
      onClick: () => setSubTab('murajaah'),
    },
    {
      id: 'evaluasi',
      label: 'Evaluasi Tahfidz',
      icon: 'fact_check',
      active: activeTab === 'evaluasi',
      onClick: () => setSubTab('evaluasi'),
    },
  ];

  const handleSaveSetoran = (e: React.FormEvent) => {
    e.preventDefault();
    const targetSantri = santriList.find((s) => s.nama === santriNama);
    const nilai =
      predikat.includes('Mumtaz') ? 97 : predikat.includes('Jayyid Jiddan') ? 92 : 86;
    addSetoran({
      santriNama,
      kelas: targetSantri?.kelas || 'XI IPA 1',
      juzSurah,
      jenis,
      halaman,
      predikat,
      nilai,
      ustadz: 'Ust. H. Ahmad Syafiq',
      tanggal: '23 Mei 2025',
    });
    setShowModal(false);
    if (activeTab === 'input-setoran') setSubTab('monitoring');
  };

  const sortedTop5 = [...santriList]
    .sort((a, b) => b.hafalanHalaman - a.hafalanHalaman)
    .slice(0, 5);

  const totalHalamanTersimpan =
    2845 + setoranList.slice(5).reduce((acc, s) => acc + s.halaman, 0);

  return (
    <AppShell
      profileName="Administrator"
      profileSubtitle="Koordinator Tahfidz"
      profileIcon="person"
      navItems={navItems}
      navLabel="Menu Tahfidz"
      bottomBoxTitle="Tahun Ajaran"
      bottomBoxValue="2024/2025 Genap"
      showBackToAdmin
      headerTitle="Dashboard Tahfidz"
      headerSubtitle="Ringkasan aktivitas Program Tahfidz Al-Qur'an Misbahunnur"
      headerActions={
        <div className="flex items-center gap-gutter-sm flex-wrap">
          <span className="px-3 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm">
            Tahfidz Reguler
          </span>
          <button
            type="button"
            onClick={() => {
              downloadCsvFile(
                'Rekap_Setoran_Tahfidz_Misbahunnur',
                ['Santri', 'Kelas', 'Juz/Surah', 'Jenis', 'Halaman', 'Predikat', 'Nilai', 'Ustadz', 'Tanggal'],
                setoranList.map((s) => [
                  s.santriNama,
                  s.kelas,
                  s.juzSurah,
                  s.jenis,
                  s.halaman,
                  s.predikat,
                  s.nilai,
                  s.ustadz,
                  s.tanggal,
                ])
              );
              showToast('Rekap setoran tahfidz (.csv) berhasil diekspor ke file lokal.');
            }}
            className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-surface border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            <span>Ekspor CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>Input Setoran Baru</span>
          </button>
        </div>
      }
    >
      {/* 6 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Total Santri Tahfidz
          </span>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {354 + santriList.length}
          </p>
          <p className="font-label text-label-sm text-success tabular-nums">↑ 12 dari bulan lalu</p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Total Hafalan Tersimpan
          </span>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {totalHalamanTersimpan.toLocaleString('id-ID')} Halaman
          </p>
          <p className="font-label text-label-sm text-success tabular-nums">
            ↑ 185 halaman bulan ini
          </p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Target vs Realisasi Bulan Ini
          </span>
          <p className="font-headline text-headline-lg text-light-primary-container tabular-nums">
            67% (804 / 1.200)
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
            Sisa Target: 396 Halaman
          </p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Setoran Hari Ini
          </span>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {123 + setoranList.length}
          </p>
          <p className="font-label text-label-sm text-success tabular-nums">↑ 18 dari kemarin</p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Murajaah Hari Ini
          </span>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            96 Sesi
          </p>
          <p className="font-label text-label-sm text-success tabular-nums">↑ 10 dari kemarin</p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Santri Terbaik
          </span>
          <p className="font-headline text-headline-sm text-light-on-surface">
            {sortedTop5[0]?.nama} ({sortedTop5[0]?.kelas})
          </p>
          <p className="font-label text-label-sm text-warning tabular-nums">
            Nilai {sortedTop5[0]?.nilaiTahfidz} • {sortedTop5[0]?.hafalanHalaman} Halaman
          </p>
        </article>
      </section>

      {activeTab === 'dashboard' && (
        <>
          {/* Progress Chart + Top 5 Santri */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch">
            <article className="lg:col-span-7 bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-md">
              <header className="flex items-center justify-between">
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  Progress Hafalan (6 Bulan Terakhir)
                </h2>
                <span className="font-label text-label-md text-success tabular-nums">
                  Capaian Tahun Ini: 81%
                </span>
              </header>
              <svg
                viewBox="0 0 560 180"
                className="w-full h-44"
                role="img"
                aria-label="Grafik progress target dan realisasi hafalan"
              >
                <line x1="40" y1="20" x2="540" y2="20" stroke="#DCE3DD" strokeWidth="1" strokeDasharray="3 3" />
                <line x1="40" y1="65" x2="540" y2="65" stroke="#DCE3DD" strokeWidth="1" strokeDasharray="3 3" />
                <line x1="40" y1="110" x2="540" y2="110" stroke="#DCE3DD" strokeWidth="1" strokeDasharray="3 3" />
                <line x1="40" y1="155" x2="540" y2="155" stroke="#BFC9BF" strokeWidth="1" />
                <text x="65" y="172" textAnchor="middle" fontSize="10" fill="#707971">Des 2024</text>
                <text x="155" y="172" textAnchor="middle" fontSize="10" fill="#707971">Jan 2025</text>
                <text x="245" y="172" textAnchor="middle" fontSize="10" fill="#707971">Feb 2025</text>
                <text x="335" y="172" textAnchor="middle" fontSize="10" fill="#707971">Mar 2025</text>
                <text x="425" y="172" textAnchor="middle" fontSize="10" fill="#707971">Apr 2025</text>
                <text x="515" y="172" textAnchor="middle" fontSize="10" fill="#707971">Mei 2025</text>
                <polyline fill="none" stroke="#157347" strokeWidth="2.5" points="65,125 155,105 245,85 335,65 425,45 515,28" />
                <polyline fill="none" stroke="#1D6FA5" strokeWidth="2.5" points="65,132 155,114 245,98 335,82 425,62 515,48" />
              </svg>
              <div className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant text-body-sm text-light-on-surface-variant">
                <span className="tabular-nums">Total Target: 14.400 Halaman</span>
                <span className="tabular-nums">Total Realisasi: 11.664 Halaman (81%)</span>
              </div>
            </article>

            <article className="lg:col-span-5 bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
              <header className="flex items-center justify-between">
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  Top 5 Santri Hafalan Terbanyak
                </h2>
              </header>
              <ul className="divide-y divide-light-outline-variant">
                {sortedTop5.map((s, idx) => (
                  <li
                    key={s.id}
                    className="py-2 first:pt-0 last:pb-0 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-title text-title-md">
                        {idx + 1}. {s.nama}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {s.kelas}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-label text-label-md text-light-primary-container tabular-nums">
                        {s.hafalanHalaman} hlm
                      </p>
                      <p className="font-body text-body-sm text-success tabular-nums">
                        Nilai {s.nilaiTahfidz}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </article>
          </section>

          {/* Hadith Quote Banner */}
          <blockquote className="bg-light-surface border border-light-outline-variant rounded-md px-gutter-lg py-gutter-md text-center">
            <p className="font-body text-body-md italic text-light-on-surface">
              “Sebaik-baik kalian adalah yang belajar Al-Qur'an dan mengajarkannya.”
            </p>
            <footer className="font-label text-label-md text-light-primary-container mt-1">
              (HR. Bukhari)
            </footer>
          </blockquote>
        </>
      )}

      {activeTab === 'input-setoran' && (
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg max-w-2xl">
          <h2 className="font-headline text-headline-sm text-light-on-surface mb-1">
            Formulir Input Setoran Hafalan
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant mb-4">
            Catat setoran Ziyadah atau Murajaah santri secara langsung.
          </p>
          <form onSubmit={handleSaveSetoran} className="flex flex-col gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Santri</span>
                <select
                  value={santriNama}
                  onChange={(e) => setSantriNama(e.target.value)}
                  className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
                >
                  {santriList.map((s) => (
                    <option key={s.id} value={s.nama}>
                      {s.nama} ({s.kelas})
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Jenis Setoran</span>
                <select
                  value={jenis}
                  onChange={(e) => setJenis(e.target.value as 'Ziyadah' | 'Murajaah')}
                  className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
                >
                  <option value="Ziyadah">Ziyadah (Hafalan Baru)</option>
                  <option value="Murajaah">Murajaah (Pengulangan)</option>
                </select>
              </label>
            </div>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Juz / Surah &amp; Ayat</span>
              <input
                type="text"
                value={juzSurah}
                onChange={(e) => setJuzSurah(e.target.value)}
                required
                className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Jumlah Halaman</span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={halaman}
                  onChange={(e) => setHalaman(Number(e.target.value))}
                  className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Predikat</span>
                <select
                  value={predikat}
                  onChange={(e) => setPredikat(e.target.value)}
                  className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
                >
                  <option>Mumtaz (A)</option>
                  <option>Jayyid Jiddan (B+)</option>
                  <option>Jayyid (B)</option>
                </select>
              </label>
            </div>
            <button
              type="submit"
              className="mt-2 py-2.5 px-4 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-lg hover:bg-light-primary"
            >
              Simpan Setoran Hafalan
            </button>
          </form>
        </article>
      )}

      {(activeTab === 'monitoring' ||
        activeTab === 'murajaah' ||
        activeTab === 'target' ||
        activeTab === 'evaluasi') && (
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between">
            <div>
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                {activeTab === 'murajaah'
                  ? 'Catatan Murajaah Santri'
                  : activeTab === 'target'
                    ? 'Target & Capaian Juz per Santri'
                    : activeTab === 'evaluasi'
                      ? 'Evaluasi & Ujian Tasmi Tahfidz'
                      : 'Monitoring Setoran Hafalan Terbaru'}
              </h2>
            </div>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Santri</th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Kelas</th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Juz / Surah</th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Jenis</th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Tanggal</th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Predikat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {setoranList
                  .filter((st) => (activeTab === 'murajaah' ? st.jenis === 'Murajaah' : true))
                  .map((st) => (
                    <tr key={st.id}>
                      <td className="py-2.5 px-3 font-title text-title-md">{st.santriNama}</td>
                      <td className="py-2.5 px-3 font-body text-body-sm">{st.kelas}</td>
                      <td className="py-2.5 px-3 font-body text-body-sm">{st.juzSurah}</td>
                      <td className="py-2.5 px-3 font-label text-label-sm">{st.jenis}</td>
                      <td className="py-2.5 px-3 font-body text-body-sm tabular-nums">{st.tanggal}</td>
                      <td className="py-2.5 px-3">
                        <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums">
                          {st.predikat} • {st.nilai}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </article>
      )}

      {/* Modal Input Setoran */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-light-surface border border-light-outline-variant rounded-md max-w-md w-full p-gutter-lg shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                Input Setoran Baru
              </h3>
              <button type="button" onClick={() => setShowModal(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleSaveSetoran} className="mt-4 flex flex-col gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Santri</span>
                <select
                  value={santriNama}
                  onChange={(e) => setSantriNama(e.target.value)}
                  className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
                >
                  {santriList.map((s) => (
                    <option key={s.id} value={s.nama}>
                      {s.nama} ({s.kelas})
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Juz / Surah</span>
                <input
                  type="text"
                  value={juzSurah}
                  onChange={(e) => setJuzSurah(e.target.value)}
                  required
                  className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">Jenis</span>
                  <select
                    value={jenis}
                    onChange={(e) => setJenis(e.target.value as 'Ziyadah' | 'Murajaah')}
                    className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
                  >
                    <option value="Ziyadah">Ziyadah</option>
                    <option value="Murajaah">Murajaah</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">Predikat</span>
                  <select
                    value={predikat}
                    onChange={(e) => setPredikat(e.target.value)}
                    className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
                  >
                    <option>Mumtaz (A)</option>
                    <option>Jayyid Jiddan (B+)</option>
                    <option>Jayyid (B)</option>
                  </select>
                </label>
              </div>
              <div className="flex justify-end gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-md"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md"
                >
                  Simpan Setoran
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
};
