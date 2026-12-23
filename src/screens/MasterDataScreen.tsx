import React, { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { getAdminNavItems } from '../components/adminNav';
import { useSiap } from '../context/SiapContext';
import { MASTER_ENTITIES } from '../data/initialData';
import { downloadCsvFile } from '../utils/exportLocal';

export const MasterDataScreen: React.FC = () => {
  const { navigate, subTab, setSubTab, santriList, addSantri, pegawaiList, showToast } = useSiap();
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  // Add Santri form state
  const [newNama, setNewNama] = useState('');
  const [newNis, setNewNis] = useState('202501007');
  const [newKelas, setNewKelas] = useState('XI IPA 1');
  const [newKamar, setNewKamar] = useState('Al-Farabi 03');
  const [newWali, setNewWali] = useState('');

  const activeEntityKey = subTab !== 'default' ? subTab : '';
  const activeEntity = MASTER_ENTITIES.find((m) => m.key === activeEntityKey);

  const filteredSantri = santriList.filter(
    (s) =>
      s.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.nis.includes(searchQuery) ||
      s.kelas.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddSantri = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNama.trim()) return;
    addSantri({
      nis: newNis,
      nama: newNama.trim(),
      kelas: newKelas,
      program: 'Tahfidz Reguler',
      kamar: newKamar,
      wali: newWali.trim() || 'Wali Santri',
      hafalanHalaman: 0,
      juzSelesai: 0,
      nilaiTahfidz: 90,
      kehadiranPersen: 100,
      statusSpp: 'Lunas',
    });
    setNewNama('');
    setNewWali('');
    setShowAddModal(false);
  };

  return (
    <AppShell
      profileName="Administrator"
      profileSubtitle="Super Admin"
      profileIcon="person"
      showActiveDot
      navItems={getAdminNavItems('master-data', navigate)}
      navLabel="Menu Utama"
      bottomBoxTitle="Tahun Ajaran"
      bottomBoxValue="2024/2025 Genap"
      bottomBoxExpandable
      showBackToAdmin
      headerTitle="Master Data"
      headerSubtitle="Kelola seluruh data induk fondasi sistem informasi pesantren"
      showDateAndNotif
    >
      {/* Intro Banner */}
      <section className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md">
          <div className="w-12 h-12 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[24px]">storage</span>
          </div>
          <div>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Dashboard Master Data
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Kelola dan pantau seluruh data master yang menjadi fondasi sistem SIAP-Padu
            </p>
          </div>
        </div>
        <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md px-gutter-md py-gutter-sm flex items-center gap-gutter-sm">
          <span className="material-symbols-outlined text-[18px] text-light-primary-container">
            info
          </span>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Data master adalah data dasar yang digunakan di seluruh modul sistem.
          </p>
        </div>
      </section>

      {activeEntity ? (
        <section className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
          <header className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-sm border-b border-light-outline-variant">
            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => setSubTab('default')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-light-surface-container-low"
              >
                <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                <span>Semua Entitas</span>
              </button>
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Kelola {activeEntity.title}
              </h2>
            </div>

            <div className="flex items-center gap-gutter-sm">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Cari ${activeEntity.title.toLowerCase()}...`}
                className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface text-body-sm"
              />
              {activeEntity.key === 'santri' ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      downloadCsvFile(
                        'Master_Data_Santri_Misbahunnur',
                        ['NIS', 'Nama Santri', 'Kelas', 'Program', 'Kamar', 'Wali Santri', 'Juz Selesai', 'Hafalan (Hlm)', 'Status SPP'],
                        filteredSantri.map((s) => [
                          s.nis,
                          s.nama,
                          s.kelas,
                          s.program,
                          s.kamar,
                          s.wali,
                          s.juzSelesai,
                          s.hafalanHalaman,
                          s.statusSpp,
                        ])
                      );
                      showToast('Data santri (.csv) berhasil diekspor ke file lokal.');
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-label-sm hover:bg-light-surface-container-low whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-[16px]">download</span>
                    <span>Ekspor CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddModal(true)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-sm hover:bg-light-primary whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-[16px]">add</span>
                    <span>Tambah Santri</span>
                  </button>
                </>
              ) : (
                <>
                  {(activeEntity.key === 'guru' || activeEntity.key === 'pegawai') && (
                    <button
                      type="button"
                      onClick={() => {
                        downloadCsvFile(
                          `Master_${activeEntity.title.replace(/\s+/g, '_')}`,
                          ['NIP', 'Nama', 'Jabatan', 'Unit', 'Kehadiran', 'Status'],
                          pegawaiList.map((p) => [p.nip, p.nama, p.jabatan, p.unit, p.kehadiran, p.status])
                        );
                        showToast(`${activeEntity.title} (.csv) berhasil diekspor ke file lokal.`);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-label-sm hover:bg-light-surface-container-low whitespace-nowrap"
                    >
                      <span className="material-symbols-outlined text-[16px]">download</span>
                      <span>Ekspor CSV</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => showToast(`Sinkronisasi ${activeEntity.title} selesai.`)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-sm hover:bg-light-primary whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-[16px]">sync</span>
                    <span>Sinkronkan Data</span>
                  </button>
                </>
              )}
            </div>
          </header>

          {activeEntity.key === 'santri' ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                    <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">NIS</th>
                    <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Nama Santri</th>
                    <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Kelas</th>
                    <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Kamar</th>
                    <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Wali Santri</th>
                    <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant text-right">Hafalan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {filteredSantri.map((s) => (
                    <tr key={s.id} className="hover:bg-light-surface-container-low/60">
                      <td className="py-2.5 px-3 font-mono text-mono-sm tabular-nums">{s.nis}</td>
                      <td className="py-2.5 px-3 font-title text-title-md">{s.nama}</td>
                      <td className="py-2.5 px-3 font-body text-body-sm">{s.kelas}</td>
                      <td className="py-2.5 px-3 font-body text-body-sm">{s.kamar}</td>
                      <td className="py-2.5 px-3 font-body text-body-sm text-light-on-surface-variant">{s.wali}</td>
                      <td className="py-2.5 px-3 font-label text-label-sm text-light-primary-container text-right tabular-nums">
                        {s.juzSelesai} Juz ({s.hafalanHalaman} Hlm)
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : activeEntity.key === 'guru' || activeEntity.key === 'pegawai' ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                    <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">NIP</th>
                    <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Nama</th>
                    <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Jabatan</th>
                    <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Unit</th>
                    <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {pegawaiList.map((p) => (
                    <tr key={p.id} className="hover:bg-light-surface-container-low/60">
                      <td className="py-2.5 px-3 font-mono text-mono-sm tabular-nums">{p.nip}</td>
                      <td className="py-2.5 px-3 font-title text-title-md">{p.nama}</td>
                      <td className="py-2.5 px-3 font-body text-body-sm">{p.jabatan}</td>
                      <td className="py-2.5 px-3 font-body text-body-sm text-light-on-surface-variant">{p.unit}</td>
                      <td className="py-2.5 px-3">
                        <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-gutter-md bg-light-surface-container-low rounded-md border border-light-outline-variant flex items-center justify-between">
              <div>
                <p className="font-title text-title-md text-light-on-surface">
                  Total {activeEntity.count} entri {activeEntity.title} aktif
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                  Semua referensi {activeEntity.title.toLowerCase()} terintegrasi dengan modul Akademik, Tahfidz, dan Keuangan.
                </p>
              </div>
              <span className="px-3 py-1 rounded bg-success-container text-on-success-container font-label text-label-sm">
                Tervalidasi
              </span>
            </div>
          )}
        </section>
      ) : (
        /* 14 Master Data Cards Grid */
        <section
          aria-label="Daftar Entitas Master Data"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-gutter-md items-stretch"
        >
          {MASTER_ENTITIES.map((ent) => {
            const displayCount =
              ent.key === 'santri' ? 354 + santriList.length : ent.count;
            return (
              <article
                key={ent.key}
                className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col items-center text-center justify-between gap-gutter-sm h-full"
              >
                <span className="w-12 h-12 rounded-full bg-success-container text-on-success-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[24px]">{ent.icon}</span>
                </span>
                <div>
                  <h3 className="font-title text-title-md text-light-on-surface">{ent.title}</h3>
                  <p className="font-headline text-headline-lg text-light-on-surface tabular-nums mt-1">
                    {displayCount}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">Data</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSubTab(ent.key)}
                  className="w-full inline-flex items-center justify-center gap-1 px-gutter-md py-2 rounded border border-light-outline-variant text-light-primary-container hover:bg-light-primary-soft/40 transition-colors"
                >
                  <span className="font-label text-label-md">Kelola Data</span>
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </button>
              </article>
            );
          })}
        </section>
      )}

      {/* Add Santri Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-light-surface border border-light-outline-variant rounded-md max-w-md w-full p-gutter-lg shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                Tambah Data Santri Baru
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-light-outline hover:text-light-on-surface"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleAddSantri} className="mt-4 flex flex-col gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">NIS</span>
                <input
                  type="text"
                  value={newNis}
                  onChange={(e) => setNewNis(e.target.value)}
                  required
                  className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Nama Lengkap Santri</span>
                <input
                  type="text"
                  value={newNama}
                  onChange={(e) => setNewNama(e.target.value)}
                  placeholder="Contoh: Abdullah Azam"
                  required
                  className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">Kelas</span>
                  <select
                    value={newKelas}
                    onChange={(e) => setNewKelas(e.target.value)}
                    className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
                  >
                    <option>XI IPA 1</option>
                    <option>XI IPA 2</option>
                    <option>X IPA 1</option>
                    <option>X IPA 2</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">Kamar Asrama</span>
                  <input
                    type="text"
                    value={newKamar}
                    onChange={(e) => setNewKamar(e.target.value)}
                    className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Nama Wali Santri</span>
                <input
                  type="text"
                  value={newWali}
                  onChange={(e) => setNewWali(e.target.value)}
                  placeholder="Nama orang tua / wali"
                  className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
                />
              </label>
              <div className="flex items-center justify-end gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-md"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary"
                >
                  Simpan Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
};
