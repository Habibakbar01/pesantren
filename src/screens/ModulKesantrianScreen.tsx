import React, { useState } from 'react';
import { AppShell, SidebarNavItem } from '../components/AppShell';
import { useSiap } from '../context/SiapContext';

export const ModulKesantrianScreen: React.FC = () => {
  const { subTab, setSubTab, izinList, addIzin, updateIzinStatus, santriList, showToast } = useSiap();
  const [showModal, setShowModal] = useState(false);

  const [santriNama, setSantriNama] = useState(santriList[0]?.nama || 'Ahmad Fauzan');
  const [keperluan, setKeperluan] = useState('');
  const [jadwalKembali, setJadwalKembali] = useState('24 Mei 2025, 17:00');

  const activeTab =
    subTab === 'perizinan' || subTab === 'pelanggaran' || subTab === 'konseling'
      ? subTab
      : 'kamar';

  const navItems: SidebarNavItem[] = [
    {
      id: 'kamar',
      label: 'Kamar & Penempatan',
      icon: 'bed',
      active: activeTab === 'kamar',
      onClick: () => setSubTab('kamar'),
    },
    {
      id: 'perizinan',
      label: 'Perizinan Keluar',
      icon: 'door_front',
      active: activeTab === 'perizinan',
      onClick: () => setSubTab('perizinan'),
    },
    {
      id: 'pelanggaran',
      label: 'Pelanggaran & Pembinaan',
      icon: 'gavel',
      active: activeTab === 'pelanggaran',
      onClick: () => setSubTab('pelanggaran'),
    },
    {
      id: 'konseling',
      label: 'Konseling Santri',
      icon: 'psychology',
      active: activeTab === 'konseling',
      onClick: () => setSubTab('konseling'),
    },
  ];

  const handleSaveIzin = (e: React.FormEvent) => {
    e.preventDefault();
    const s = santriList.find((item) => item.nama === santriNama);
    addIzin({
      santriNama,
      kamar: `Asrama ${s?.kamar || 'Al-Farabi 02'}`,
      keperluan: keperluan.trim() || 'Keperluan keluarga',
      jadwalKembali,
      status: 'Disetujui',
    });
    setKeperluan('');
    setShowModal(false);
  };

  return (
    <AppShell
      profileName="Musyrif / Kesantrian"
      profileSubtitle="Pembinaan & Asrama"
      profileIcon="home_work"
      navItems={navItems}
      navLabel="Menu Kesantrian"
      bottomBoxTitle="Total Asrama"
      bottomBoxValue="64 Kamar Aktif"
      showBackToAdmin
      headerTitle="Modul Kesantrian"
      headerSubtitle="Pengelolaan kamar asrama, penempatan santri, perizinan keluar, pembinaan, dan konseling"
      headerActions={
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">add_circle</span>
          <span>Catat Izin Keluar</span>
        </button>
      }
    >
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Okupansi Asrama
          </span>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            360 / 384
          </p>
          <p className="font-body text-body-sm text-success tabular-nums">
            93.7% kapasitas terisi
          </p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Perizinan Keluar Aktif
          </span>
          <p className="font-headline text-headline-lg text-info tabular-nums">
            {izinList.filter((i) => i.status !== 'Sudah Kembali').length + 5} Santri
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            2 izin pulang • 5 berobat
          </p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Catatan Pembinaan Bulan Ini
          </span>
          <p className="font-headline text-headline-lg text-warning tabular-nums">14 Kasus</p>
          <p className="font-body text-body-sm text-light-on-surface-variant">11 selesai dibina</p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Sesi Konseling Terjadwal
          </span>
          <p className="font-headline text-headline-lg text-light-primary-container tabular-nums">
            5 Sesi
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">Pekan ini</p>
        </article>
      </section>

      {(activeTab === 'kamar' || activeTab === 'perizinan') && (
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Daftar Perizinan Keluar &amp; Mutasi Kamar
            </h2>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Nama Santri</th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Kamar</th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Keperluan</th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Jadwal Kembali</th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Status</th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {izinList.map((iz) => (
                  <tr key={iz.id}>
                    <td className="py-3 px-3 font-title text-title-md">{iz.santriNama}</td>
                    <td className="py-3 px-3 font-body text-body-sm">{iz.kamar}</td>
                    <td className="py-3 px-3 font-body text-body-sm text-light-on-surface-variant">
                      {iz.keperluan}
                    </td>
                    <td className="py-3 px-3 font-body text-body-sm tabular-nums">
                      {iz.jadwalKembali}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                          iz.status === 'Sedang Keluar'
                            ? 'bg-info-container text-on-info-container'
                            : 'bg-success-container text-on-success-container'
                        }`}
                      >
                        {iz.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      {iz.status !== 'Sudah Kembali' && (
                        <button
                          type="button"
                          onClick={() => updateIzinStatus(iz.id, 'Sudah Kembali')}
                          className="px-2.5 py-1 rounded border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container-low"
                        >
                          Tandai Kembali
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

      {activeTab === 'pelanggaran' && (
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Catatan Kedisiplinan &amp; Pembinaan Karakter
            </h2>
            <button
              type="button"
              onClick={() => showToast('Laporan pembinaan diperbarui.')}
              className="px-3 py-1.5 rounded border border-light-outline-variant font-label text-label-sm"
            >
              Rekap Poin
            </button>
          </header>
          <ul className="divide-y divide-light-outline-variant">
            <li className="py-3 flex items-center justify-between">
              <div>
                <p className="font-title text-title-md">Terlambat Shalat Subuh Berjamaah — Kelas X IPA 2</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Pembinaan: Murojaah 1 Juz bersama Musyrif • 20 Mei 2025
                </p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                Selesai Dibina
              </span>
            </li>
            <li className="py-3 flex items-center justify-between">
              <div>
                <p className="font-title text-title-md">Kebersihan Kamar Al-Ghazali 02</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Pembinaan: Piket kebersihan serambi asrama • 22 Mei 2025
                </p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">
                Dalam Pantauan
              </span>
            </li>
          </ul>
        </article>
      )}

      {activeTab === 'konseling' && (
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
          <header>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Jadwal Konseling &amp; Pendampingan Santri
            </h2>
          </header>
          <ul className="divide-y divide-light-outline-variant">
            <li className="py-3 flex items-center justify-between">
              <div>
                <p className="font-title text-title-md">Pendampingan Adaptasi Santri Baru</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Ust. Abdul Mughni • Ruang BK Asrama • 24 Mei 2025, 16:00
                </p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-info-container text-on-info-container font-label text-label-sm">
                Terjadwal
              </span>
            </li>
            <li className="py-3 flex items-center justify-between">
              <div>
                <p className="font-title text-title-md">Konsultasi Target Hafalan 30 Juz</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Ust. H. Ahmad Syafiq • Masjid Utama • 25 Mei 2025, 08:30
                </p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                Terkonfirmasi
              </span>
            </li>
          </ul>
        </article>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-light-surface border border-light-outline-variant rounded-md max-w-md w-full p-gutter-lg shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                Catat Izin Keluar Santri
              </h3>
              <button type="button" onClick={() => setShowModal(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleSaveIzin} className="mt-4 flex flex-col gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Santri</span>
                <select
                  value={santriNama}
                  onChange={(e) => setSantriNama(e.target.value)}
                  className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
                >
                  {santriList.map((s) => (
                    <option key={s.id} value={s.nama}>
                      {s.nama} — {s.kamar}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Keperluan</span>
                <input
                  type="text"
                  value={keperluan}
                  onChange={(e) => setKeperluan(e.target.value)}
                  placeholder="Contoh: Kontrol gigi / Acara keluarga"
                  required
                  className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Jadwal Kembali</span>
                <input
                  type="text"
                  value={jadwalKembali}
                  onChange={(e) => setJadwalKembali(e.target.value)}
                  required
                  className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
                />
              </label>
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
                  Simpan Izin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
};
