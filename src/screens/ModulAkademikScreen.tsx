import React, { useState } from 'react';
import { AppShell, SidebarNavItem } from '../components/AppShell';
import { useSiap } from '../context/SiapContext';

export const ModulAkademikScreen: React.FC = () => {
  const {
    subTab,
    setSubTab,
    jadwalList,
    presensiList,
    updatePresensiStatus,
    nilaiList,
    updateNilai,
    showToast,
  } = useSiap();

  const activeTab =
    subTab === 'presensi' || subTab === 'nilai' || subTab === 'kalender'
      ? subTab
      : 'jadwal';

  const [selectedKelas, setSelectedKelas] = useState('XI IPA 1');
  const [editingNilaiId, setEditingNilaiId] = useState<string | null>(null);
  const [editUts, setEditUts] = useState<number>(90);
  const [editUas, setEditUas] = useState<number>(92);

  const navItems: SidebarNavItem[] = [
    {
      id: 'jadwal',
      label: 'Jadwal Pelajaran',
      icon: 'calendar_view_week',
      active: activeTab === 'jadwal',
      onClick: () => setSubTab('jadwal'),
    },
    {
      id: 'presensi',
      label: 'Presensi Harian',
      icon: 'fact_check',
      active: activeTab === 'presensi',
      onClick: () => setSubTab('presensi'),
    },
    {
      id: 'nilai',
      label: 'Input Nilai & Rapor',
      icon: 'grading',
      active: activeTab === 'nilai',
      onClick: () => setSubTab('nilai'),
    },
    {
      id: 'kalender',
      label: 'Kalender Akademik',
      icon: 'event_note',
      active: activeTab === 'kalender',
      onClick: () => setSubTab('kalender'),
    },
  ];

  const kelasJadwal = jadwalList.filter((j) => j.kelas === selectedKelas);

  const handlePrintRapor = () => {
    showToast(`Menyiapkan pratinjau cetak rapor Kelas ${selectedKelas}...`, 'info');
    window.print();
  };

  return (
    <AppShell
      profileName="Bidang Akademik"
      profileSubtitle="Kurikulum & Penilaian"
      profileIcon="school"
      navItems={navItems}
      navLabel="Menu Akademik"
      bottomBoxTitle="Semester Aktif"
      bottomBoxValue="Genap 2024/2025"
      showBackToAdmin
      headerTitle="Modul Akademik"
      headerSubtitle="Jadwal pelajaran, presensi harian, penilaian UTS/UAS, rapor, dan agenda pendidikan"
      headerActions={
        <div className="flex items-center gap-gutter-sm">
          <select
            value={selectedKelas}
            onChange={(e) => setSelectedKelas(e.target.value)}
            aria-label="Pilih Kelas"
            className="px-3 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant font-label text-label-md text-light-on-surface"
          >
            <option value="XI IPA 1">Kelas XI IPA 1</option>
            <option value="XI IPA 2">Kelas XI IPA 2</option>
            <option value="X IPA 1">Kelas X IPA 1</option>
          </select>
          <button
            type="button"
            onClick={handlePrintRapor}
            className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">print</span>
            <span>Cetak Rapor</span>
          </button>
        </div>
      }
    >
      {/* 4 Academic Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Total Mata Pelajaran
          </span>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">52</p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Umum &amp; Kepesantrenan
          </p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Presensi Hari Ini
          </span>
          <p className="font-headline text-headline-lg text-success tabular-nums">94.2%</p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            339 hadir • 14 izin • 7 sakit
          </p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Progres Input Nilai UAS
          </span>
          <p className="font-headline text-headline-lg text-light-primary-container tabular-nums">
            86%
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            45 dari 52 mapel selesai
          </p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Agenda Terdekat
          </span>
          <p className="font-headline text-headline-sm text-light-on-surface">UAS Genap 2025</p>
          <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
            2 – 10 Juni 2025
          </p>
        </article>
      </section>

      {activeTab === 'jadwal' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch">
          {/* Jadwal Hari Ini (7 cols) */}
          <article className="lg:col-span-7 bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Jadwal Pelajaran Hari Ini (Jum'at)
              </h2>
              <span className="font-label text-label-md text-light-primary-container">
                Kelas {selectedKelas}
              </span>
            </header>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                    <th className="py-2 px-3 font-label text-label-md text-light-on-surface-variant">Jam</th>
                    <th className="py-2 px-3 font-label text-label-md text-light-on-surface-variant">Mata Pelajaran / Kitab</th>
                    <th className="py-2 px-3 font-label text-label-md text-light-on-surface-variant">Ustadz / Guru</th>
                    <th className="py-2 px-3 font-label text-label-md text-light-on-surface-variant">Ruang</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {kelasJadwal.map((j) => (
                    <tr key={j.id}>
                      <td className="py-2.5 px-3 font-mono text-mono-sm tabular-nums">{j.jam}</td>
                      <td className="py-2.5 px-3 font-title text-title-md">{j.mapel}</td>
                      <td className="py-2.5 px-3 font-body text-body-sm text-light-on-surface-variant">
                        {j.pengajar}
                      </td>
                      <td className="py-2.5 px-3 font-body text-body-sm">{j.ruang}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          {/* Kalender Pendidikan (5 cols) */}
          <article className="lg:col-span-5 bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
            <header>
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Kalender Pendidikan &amp; Agenda
              </h2>
            </header>
            <ul className="divide-y divide-light-outline-variant">
              <li className="py-2.5 first:pt-0 flex items-center justify-between gap-gutter-sm">
                <div>
                  <p className="font-title text-title-md text-light-on-surface">
                    Ujian Akhir Semester Genap
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Seluruh jenjang MTs &amp; MA
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded bg-success-container text-on-success-container font-label text-label-sm tabular-nums shrink-0">
                  2–10 Jun
                </span>
              </li>
              <li className="py-2.5 flex items-center justify-between gap-gutter-sm">
                <div>
                  <p className="font-title text-title-md text-light-on-surface">
                    Libur Hari Raya Idul Adha
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Kegiatan KBM diliburkan
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded bg-info-container text-on-info-container font-label text-label-sm tabular-nums shrink-0">
                  6–8 Jun
                </span>
              </li>
              <li className="py-2.5 last:pb-0 flex items-center justify-between gap-gutter-sm">
                <div>
                  <p className="font-title text-title-md text-light-on-surface">
                    Pembagian Rapor Semester Genap
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Bersama Wali Santri di Aula
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded bg-warning-container text-on-warning-container font-label text-label-sm tabular-nums shrink-0">
                  21 Jun
                </span>
              </li>
            </ul>
          </article>
        </section>
      )}

      {activeTab === 'presensi' && (
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between">
            <div>
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Presensi Harian Santri
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Klik status kehadiran untuk memperbarui absensi hari ini (23 Mei 2025)
              </p>
            </div>
            <button
              type="button"
              onClick={() => showToast('Rekap presensi harian tersimpan.')}
              className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary"
            >
              Simpan Presensi
            </button>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">NIS</th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Nama Santri</th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Kelas</th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Status Kehadiran</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {presensiList.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5 px-3 font-mono text-mono-sm tabular-nums">{p.nis}</td>
                    <td className="py-2.5 px-3 font-title text-title-md">{p.nama}</td>
                    <td className="py-2.5 px-3 font-body text-body-sm">{p.kelas}</td>
                    <td className="py-2.5 px-3">
                      <div className="inline-flex items-center gap-1 bg-light-surface-container-low p-1 rounded">
                        {(['Hadir', 'Izin', 'Sakit', 'Alpa'] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => updatePresensiStatus(p.id, st)}
                            className={`px-2.5 py-1 rounded font-label text-label-sm transition-colors ${
                              p.status === st
                                ? 'bg-light-primary-container text-light-on-primary-container'
                                : 'text-light-on-surface-variant hover:bg-light-surface'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      )}

      {activeTab === 'nilai' && (
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
          <header>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Input Nilai UTS / UAS &amp; Rapor
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Kelola nilai evaluasi semester genap santri
            </p>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Santri</th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Kelas</th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Mata Pelajaran</th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant text-right">UTS</th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant text-right">UAS</th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant text-right">Akhir</th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {nilaiList.map((n) => (
                  <tr key={n.id}>
                    <td className="py-2.5 px-3 font-title text-title-md">{n.santriNama}</td>
                    <td className="py-2.5 px-3 font-body text-body-sm">{n.kelas}</td>
                    <td className="py-2.5 px-3 font-body text-body-sm">{n.mapel}</td>
                    <td className="py-2.5 px-3 font-mono text-mono-sm text-right tabular-nums">
                      {editingNilaiId === n.id ? (
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={editUts}
                          onChange={(e) => setEditUts(Number(e.target.value))}
                          className="w-16 text-right rounded border border-light-outline-variant px-2 py-1"
                        />
                      ) : (
                        n.uts
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-mono-sm text-right tabular-nums">
                      {editingNilaiId === n.id ? (
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={editUas}
                          onChange={(e) => setEditUas(Number(e.target.value))}
                          className="w-16 text-right rounded border border-light-outline-variant px-2 py-1"
                        />
                      ) : (
                        n.uas
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-label text-label-md text-light-primary-container text-right tabular-nums">
                      {n.akhir} ({n.predikat})
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {editingNilaiId === n.id ? (
                        <button
                          type="button"
                          onClick={() => {
                            updateNilai(n.id, editUts, editUas);
                            setEditingNilaiId(null);
                          }}
                          className="px-3 py-1 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-sm"
                        >
                          Simpan
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNilaiId(n.id);
                            setEditUts(n.uts);
                            setEditUas(n.uas);
                          }}
                          className="px-3 py-1 rounded border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container-low"
                        >
                          Ubah
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      )}

      {activeTab === 'kalender' && (
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
          <header>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Kalender Pendidikan Pesantren Semester Genap 2024/2025
            </h2>
          </header>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            <div className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant">
              <p className="font-label text-label-sm text-success">2 – 10 Juni 2025</p>
              <h3 className="font-title text-title-md mt-1">Ujian Akhir Semester Genap</h3>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                Ujian tulis dan praktik kitab untuk seluruh jenjang MTs dan MA.
              </p>
            </div>
            <div className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant">
              <p className="font-label text-label-sm text-info">6 – 8 Juni 2025</p>
              <h3 className="font-title text-title-md mt-1">Libur Hari Raya Idul Adha</h3>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                Kegiatan belajar mengajar diliburkan, pelaksanaan shalat Id dan kurban di pesantren.
              </p>
            </div>
            <div className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant">
              <p className="font-label text-label-sm text-warning">21 Juni 2025</p>
              <h3 className="font-title text-title-md mt-1">Pembagian Rapor &amp; Pengambilan Ijazah</h3>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                Pertemuan wali santri bersama wali kelas dan pembina tahfidz di Aula Utama.
              </p>
            </div>
          </div>
        </article>
      )}
    </AppShell>
  );
};
