import React, { useState } from 'react';
import { AppShell, SidebarNavItem } from '../components/AppShell';
import { useSiap } from '../context/SiapContext';
import { PpdbApplicantRecord } from '../types';
import { downloadCsvFile } from '../utils/exportLocal';

export const ModulPpdbScreen: React.FC = () => {
  const { subTab, setSubTab, navigate, ppdbList, addPpdbApplicant, updatePpdbStatus, showToast } =
    useSiap();
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  const [nama, setNama] = useState('');
  const [jenjang, setJenjang] = useState('MA Tahfizh Reguler');
  const [namaWali, setNamaWali] = useState('');
  const [noWa, setNoWa] = useState('');

  const activeTab =
    subTab === 'registrasi' ||
    subTab === 'verifikasi' ||
    subTab === 'interview' ||
    subTab === 'tes-online' ||
    subTab === 'seleksi' ||
    subTab === 'daftar-ulang'
      ? subTab
      : 'dashboard';

  const navItems: SidebarNavItem[] = [
    { id: 'dashboard', label: 'Dashboard PPDB', icon: 'dashboard', active: activeTab === 'dashboard', onClick: () => setSubTab('dashboard') },
    { id: 'registrasi', label: 'Registrasi Online', icon: 'app_registration', active: activeTab === 'registrasi', onClick: () => setSubTab('registrasi') },
    { id: 'verifikasi', label: 'Verifikasi Berkas', icon: 'fact_check', active: activeTab === 'verifikasi', onClick: () => setSubTab('verifikasi') },
    { id: 'interview', label: 'Jadwal Interview', icon: 'event', active: activeTab === 'interview', onClick: () => setSubTab('interview') },
    { id: 'tes-online', label: 'Tes Online', icon: 'quiz', active: activeTab === 'tes-online', onClick: () => setSubTab('tes-online') },
    { id: 'seleksi', label: 'Hasil Seleksi', icon: 'military_tech', active: activeTab === 'seleksi', onClick: () => setSubTab('seleksi') },
    { id: 'daftar-ulang', label: 'Daftar Ulang', icon: 'how_to_reg', active: activeTab === 'daftar-ulang', onClick: () => setSubTab('daftar-ulang') },
  ];

  const handleAddApplicant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim()) return;
    addPpdbApplicant({
      nama: nama.trim(),
      jenjang,
      namaWali: namaWali.trim() || 'Wali Calon Santri',
      noWa: noWa.trim() || '0812-0000-0000',
      berkas: 'Lengkap (4/4)',
      jadwalInterview: '26 Mei 2025, 09:00',
      status: 'Verifikasi',
    });
    setNama('');
    setNamaWali('');
    setNoWa('');
    setShowAddModal(false);
  };

  const statusBadge = (status: PpdbApplicantRecord['status']) => {
    switch (status) {
      case 'Diterima':
      case 'Daftar Ulang':
        return 'bg-success-container text-on-success-container';
      case 'Tes Online':
        return 'bg-info-container text-on-info-container';
      default:
        return 'bg-warning-container text-on-warning-container';
    }
  };

  const nextStatusFor = (status: PpdbApplicantRecord['status']): PpdbApplicantRecord['status'] => {
    if (status === 'Verifikasi') return 'Tes Online';
    if (status === 'Tes Online') return 'Diterima';
    return 'Daftar Ulang';
  };

  const filteredApplicants = ppdbList.filter((p) => {
    const matchesQuery =
      p.nama.toLowerCase().includes(search.toLowerCase()) ||
      p.noPendaftaran.toLowerCase().includes(search.toLowerCase());
    if (!matchesQuery) return false;
    if (activeTab === 'verifikasi') return p.status === 'Verifikasi';
    if (activeTab === 'tes-online') return p.status === 'Tes Online';
    if (activeTab === 'seleksi') return p.status === 'Diterima';
    if (activeTab === 'daftar-ulang') return p.status === 'Daftar Ulang';
    return true;
  });

  return (
    <AppShell
      profileName="Administrator"
      profileSubtitle="Panitia PPDB 2025/2026"
      profileIcon="person"
      navItems={navItems}
      navLabel="Menu PPDB"
      bottomBoxTitle="Gelombang Aktif"
      bottomBoxValue="Gelombang II • 2025"
      showBackToAdmin
      headerTitle="Modul PPDB Online"
      headerSubtitle="Penerimaan Peserta Didik Baru Pesantren Tahfizh Al-Qur'an Misbahunnur"
      headerActions={
        <div className="flex items-center gap-gutter-sm flex-wrap">
          <button
            type="button"
            onClick={() => {
              downloadCsvFile(
                'Data_Pendaftar_PPDB_2025',
                ['No. Pendaftaran', 'Nama Calon Santri', 'Jenjang', 'Nama Wali', 'No. WhatsApp', 'Berkas', 'Jadwal Interview', 'Status'],
                filteredApplicants.map((p) => [
                  p.noPendaftaran,
                  p.nama,
                  p.jenjang,
                  p.namaWali,
                  p.noWa,
                  p.berkas,
                  p.jadwalInterview,
                  p.status,
                ])
              );
              showToast('Data pendaftar PPDB (.csv) berhasil diekspor ke file lokal.');
            }}
            className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-surface border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            <span>Ekspor CSV</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('ppdb-online')}
            className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-surface border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">open_in_new</span>
            <span>Landing PPDB</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">person_add</span>
            <span>Tambah Pendaftar</span>
          </button>
        </div>
      }
    >
      {/* 4 Pipeline KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Total Pendaftar
          </span>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {180 + ppdbList.length}
          </p>
          <p className="font-label text-label-sm text-success tabular-nums">
            Kuota 120 Santri Baru
          </p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Menunggu Verifikasi
          </span>
          <p className="font-headline text-headline-lg text-warning tabular-nums">
            {28 + ppdbList.filter((p) => p.status === 'Verifikasi').length}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Berkas belum lengkap: 8
          </p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Lolos Seleksi &amp; Tes
          </span>
          <p className="font-headline text-headline-lg text-light-primary-container tabular-nums">
            {95 + ppdbList.filter((p) => p.status === 'Diterima').length}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Interview terjadwal: 18
          </p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Sudah Daftar Ulang
          </span>
          <p className="font-headline text-headline-lg text-success tabular-nums">
            {73 + ppdbList.filter((p) => p.status === 'Daftar Ulang').length}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            61.6% dari kuota terisi
          </p>
        </article>
      </section>

      {/* Verification & Selection Table */}
      <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
        <header className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Daftar Calon Santri &amp; Status Seleksi
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Pantau kelengkapan berkas, jadwal tes baca Al-Qur'an, dan status kelulusan
            </p>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau no. pendaftaran..."
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-body-sm text-light-on-surface placeholder:text-light-outline"
            />
          </div>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">No. Pendaftaran</th>
                <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Nama Calon Santri</th>
                <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Jenjang / Program</th>
                <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Berkas</th>
                <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Jadwal Interview</th>
                <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Status</th>
                <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filteredApplicants.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 px-3 font-mono text-mono-sm text-light-on-surface tabular-nums">
                    {p.noPendaftaran}
                  </td>
                  <td className="py-3 px-3 font-title text-title-md text-light-on-surface">
                    {p.nama}
                  </td>
                  <td className="py-3 px-3 font-body text-body-sm text-light-on-surface-variant">
                    {p.jenjang}
                  </td>
                  <td
                    className={`py-3 px-3 font-label text-label-sm ${
                      p.berkas.includes('Lengkap') ? 'text-success' : 'text-warning'
                    }`}
                  >
                    {p.berkas}
                  </td>
                  <td className="py-3 px-3 font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    {p.jadwalInterview}
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${statusBadge(
                        p.status
                      )}`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    {p.status !== 'Daftar Ulang' && (
                      <button
                        type="button"
                        onClick={() => updatePpdbStatus(p.id, nextStatusFor(p.status))}
                        className="px-2.5 py-1 rounded border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container-low"
                      >
                        Lanjut: {nextStatusFor(p.status)}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-light-surface border border-light-outline-variant rounded-md max-w-md w-full p-gutter-lg shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                Tambah Pendaftar PPDB
              </h3>
              <button type="button" onClick={() => setShowAddModal(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleAddApplicant} className="mt-4 flex flex-col gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Nama Calon Santri</span>
                <input
                  type="text"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  required
                  className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Jenjang / Program</span>
                <select
                  value={jenjang}
                  onChange={(e) => setJenjang(e.target.value)}
                  className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
                >
                  <option>MA Tahfizh Reguler</option>
                  <option>MA IPA Tahfizh</option>
                  <option>MTs Tahfizh Putra</option>
                  <option>MTs Tahfizh Putri</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Nama Wali</span>
                <input
                  type="text"
                  value={namaWali}
                  onChange={(e) => setNamaWali(e.target.value)}
                  className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">No. WhatsApp</span>
                <input
                  type="tel"
                  value={noWa}
                  onChange={(e) => setNoWa(e.target.value)}
                  className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
                />
              </label>
              <div className="flex justify-end gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-md"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md"
                >
                  Simpan Pendaftar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
};
