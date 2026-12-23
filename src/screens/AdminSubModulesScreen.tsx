import React, { useRef, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { getAdminNavItems } from '../components/adminNav';
import { useSiap } from '../context/SiapContext';
import { PengumumanRecord } from '../types';
import { downloadCsvFile } from '../utils/exportLocal';

export const ModulSdmScreen: React.FC = () => {
  const { navigate, pegawaiList, showToast } = useSiap();
  const [unitFilter, setUnitFilter] = useState<string>('Semua');

  const filtered =
    unitFilter === 'Semua'
      ? pegawaiList
      : pegawaiList.filter((p) => p.unit === unitFilter);

  return (
    <AppShell
      profileName="Administrator"
      profileSubtitle="Super Admin"
      profileIcon="person"
      showActiveDot
      navItems={getAdminNavItems('modul-sdm', navigate)}
      navLabel="Menu Utama"
      bottomBoxTitle="Tahun Ajaran"
      bottomBoxValue="2025/2026"
      bottomBoxExpandable
      headerTitle="Modul SDM & Kepegawaian"
      headerSubtitle="Manajemen data ustadz, guru pengajar, musyrif asrama, dan staf pesantren"
      showDateAndNotif
      headerActions={
        <button
          type="button"
          onClick={() => {
            downloadCsvFile(
              'Rekap_SDM_Misbahunnur',
              ['NIP', 'Nama Lengkap', 'Jabatan', 'Unit Kerja', 'Kehadiran', 'Status'],
              filtered.map((p) => [p.nip, p.nama, p.jabatan, p.unit, p.kehadiran, p.status])
            );
            showToast('Rekap SDM (.csv) berhasil diekspor ke file lokal.');
          }}
          className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">download</span>
          <span>Ekspor Rekap SDM</span>
        </button>
      }
    >
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Guru &amp; Ustadz
          </span>
          <p className="font-headline text-headline-lg text-light-primary-container tabular-nums">
            45 Orang
          </p>
          <p className="font-body text-body-sm text-success">18 pembina tahfidz bersanad</p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Pegawai &amp; Staf
          </span>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            28 Orang
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            TU, Keuangan, Sarpras &amp; Dapur
          </p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Kehadiran SDM Bulan Ini
          </span>
          <p className="font-headline text-headline-lg text-success tabular-nums">98,2%</p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Terintegrasi absensi biometrik
          </p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Unit Kerja Aktif
          </span>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            5 Unit
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Akademik, Tahfidz, Asrama, Keuangan
          </p>
        </article>
      </section>

      <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
        <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Direktori Pegawai &amp; Tenaga Pendidik
          </h2>
          <select
            value={unitFilter}
            onChange={(e) => setUnitFilter(e.target.value)}
            aria-label="Filter unit kerja"
            className="rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
          >
            <option value="Semua">Semua Unit</option>
            <option value="Kepesantrenan">Kepesantrenan</option>
            <option value="Akademik MA">Akademik MA</option>
            <option value="Kesantrian">Kesantrian</option>
            <option value="Keuangan">Keuangan</option>
            <option value="Tahfidz">Tahfidz</option>
          </select>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                  NIP
                </th>
                <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                  Nama Lengkap
                </th>
                <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                  Jabatan
                </th>
                <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                  Unit
                </th>
                <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant text-right">
                  Kehadiran
                </th>
                <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 px-3 font-mono text-mono-sm tabular-nums">{p.nip}</td>
                  <td className="py-3 px-3 font-title text-title-md">{p.nama}</td>
                  <td className="py-3 px-3 font-body text-body-sm">{p.jabatan}</td>
                  <td className="py-3 px-3 font-body text-body-sm">{p.unit}</td>
                  <td className="py-3 px-3 font-label text-label-md text-right tabular-nums">
                    {p.kehadiran}
                  </td>
                  <td className="py-3 px-3">
                    <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </AppShell>
  );
};

export const ModulKomunikasiScreen: React.FC = () => {
  const { navigate, pengumumanList, addPengumuman } = useSiap();
  const [filterKat, setFilterKat] = useState<string>('Semua');
  const [showModal, setShowModal] = useState(false);
  const [judul, setJudul] = useState('');
  const [isi, setIsi] = useState('');
  const [kategori, setKategori] = useState<PengumumanRecord['kategori']>('Umum');

  const visible =
    filterKat === 'Semua'
      ? pengumumanList
      : pengumumanList.filter((pg) => pg.kategori === filterKat);

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!judul.trim() || !isi.trim()) return;
    addPengumuman({
      judul: judul.trim(),
      isi: isi.trim(),
      tanggal: '23 Mei 2025',
      kategori,
    });
    setJudul('');
    setIsi('');
    setShowModal(false);
  };

  const badgeStyle = (kat: string) => {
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

  return (
    <AppShell
      profileName="Administrator"
      profileSubtitle="Super Admin"
      profileIcon="person"
      showActiveDot
      navItems={getAdminNavItems('modul-komunikasi', navigate)}
      navLabel="Menu Utama"
      bottomBoxTitle="Tahun Ajaran"
      bottomBoxValue="2025/2026"
      bottomBoxExpandable
      headerTitle="Modul Komunikasi & Pengumuman"
      headerSubtitle="Terbitkan pengumuman resmi dan siarkan notifikasi ke portal guru, santri, dan wali santri"
      showDateAndNotif
      headerActions={
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">campaign</span>
          <span>Buat Pengumuman</span>
        </button>
      }
    >
      <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
        <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Papan Pengumuman Pesantren ({visible.length})
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {['Semua', 'Umum', 'Tahfidz', 'Keuangan', 'Kesantrian', 'Akademik'].map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilterKat(k)}
                className={`px-3 py-1 rounded-full font-label text-label-sm border transition-colors ${
                  filterKat === k
                    ? 'bg-light-primary-container text-light-on-primary-container border-light-primary-container'
                    : 'bg-light-surface border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                {k}
              </button>
            ))}
          </div>
        </header>

        <ul className="divide-y divide-light-outline-variant">
          {visible.map((pg) => (
            <li
              key={pg.id}
              className="py-3.5 first:pt-0 last:pb-0 flex flex-wrap items-start justify-between gap-gutter-md"
            >
              <div className="max-w-3xl">
                <p className="font-title text-title-md text-light-on-surface">{pg.judul}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                  {pg.isi}
                </p>
              </div>
              <div className="flex items-center gap-gutter-sm shrink-0">
                <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  {pg.tanggal}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${badgeStyle(
                    pg.kategori
                  )}`}
                >
                  {pg.kategori}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </article>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-light-surface border border-light-outline-variant rounded-md max-w-md w-full p-gutter-lg shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                Terbitkan Pengumuman Baru
              </h3>
              <button type="button" onClick={() => setShowModal(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handlePublish} className="mt-4 flex flex-col gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Judul Pengumuman</span>
                <input
                  type="text"
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  required
                  placeholder="Misal: Jadwal Kepulangan Libur Semester"
                  className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Kategori</span>
                <select
                  value={kategori}
                  onChange={(e) => setKategori(e.target.value as PengumumanRecord['kategori'])}
                  className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
                >
                  <option value="Umum">Umum</option>
                  <option value="Tahfidz">Tahfidz</option>
                  <option value="Keuangan">Keuangan</option>
                  <option value="Kesantrian">Kesantrian</option>
                  <option value="Akademik">Akademik</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Isi Pengumuman</span>
                <textarea
                  rows={4}
                  value={isi}
                  onChange={(e) => setIsi(e.target.value)}
                  required
                  placeholder="Tuliskan isi pengumuman secara ringkas dan jelas..."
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
                  Terbitkan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
};

export const PengaturanSistemScreen: React.FC = () => {
  const {
    navigate,
    academicYear,
    setAcademicYear,
    showToast,
    exportBackupJson,
    importBackupJson,
  } = useSiap();
  const [waNotif, setWaNotif] = useState(true);
  const [autoReminder, setAutoReminder] = useState(true);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const roles = [
    { name: 'Administrator', users: 3, scope: 'Akses Penuh Seluruh Modul & RBAC' },
    { name: 'Guru / Ustadz', users: 45, scope: 'Jadwal, Presensi, Nilai & Input Tahfidz' },
    { name: 'Bendahara', users: 4, scope: 'Tagihan SPP, Verifikasi Transfer & Laporan Keuangan' },
    { name: 'Musyrif Asrama', users: 14, scope: 'Perizinan Keluar, Kedisiplinan & Kesehatan Santri' },
    { name: 'Santri', users: 360, scope: 'Portal Santri, Jadwal, Hafalan & Nilai' },
    { name: 'Wali Santri', users: 412, scope: 'Portal Wali, Progress Anak & Pembayaran VA SPP' },
  ];

  return (
    <AppShell
      profileName="Administrator"
      profileSubtitle="Super Admin"
      profileIcon="person"
      showActiveDot
      navItems={getAdminNavItems('pengaturan-sistem', navigate)}
      navLabel="Menu Utama"
      bottomBoxTitle="Tahun Ajaran"
      bottomBoxValue="2025/2026"
      bottomBoxExpandable
      headerTitle="Pengaturan Sistem & Manajemen Pengguna"
      headerSubtitle="Konfigurasi tahun ajaran aktif, notifikasi WhatsApp gateway, dan hak akses peran (RBAC)"
      showDateAndNotif
      headerActions={
        <button
          type="button"
          onClick={() => showToast('Konfigurasi sistem berhasil disimpan.')}
          className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">save</span>
          <span>Simpan Pengaturan</span>
        </button>
      }
    >
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
        <article className="lg:col-span-5 bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Preferensi Lembaga &amp; Periode
          </h2>
          <div className="flex flex-col gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Nama Lembaga</span>
              <input
                type="text"
                defaultValue="Pesantren Tahfizh Al-Qur'an Misbahunnur"
                className="rounded border border-light-outline-variant px-3 py-2 text-body-md bg-light-surface-container-low"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Tahun Ajaran Aktif</span>
              <select
                value={academicYear}
                onChange={(e) => {
                  setAcademicYear(e.target.value);
                  showToast(`Tahun ajaran aktif diubah ke ${e.target.value}.`, 'info');
                }}
                className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
              >
                <option value="2025/2026 Ganjil">2025/2026 Ganjil</option>
                <option value="2024/2025 Genap">2024/2025 Genap</option>
                <option value="2024/2025 Ganjil">2024/2025 Ganjil</option>
              </select>
            </label>
            <label className="flex items-center justify-between py-2 border-t border-light-outline-variant">
              <div>
                <p className="font-label text-label-md">Notifikasi WhatsApp Wali Santri</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Kirim ringkasan setoran tahfidz &amp; status izin keluar
                </p>
              </div>
              <input
                type="checkbox"
                checked={waNotif}
                onChange={(e) => setWaNotif(e.target.checked)}
                className="h-4 w-4 rounded text-light-primary-container"
              />
            </label>
            <label className="flex items-center justify-between py-2 border-t border-light-outline-variant">
              <div>
                <p className="font-label text-label-md">Reminder Tagihan SPP Otomatis</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Terjadwal setiap tanggal 5 dan 10 tiap bulan
                </p>
              </div>
              <input
                type="checkbox"
                checked={autoReminder}
                onChange={(e) => setAutoReminder(e.target.checked)}
                className="h-4 w-4 rounded text-light-primary-container"
              />
            </label>
          </div>
        </article>

        <article className="lg:col-span-7 bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Matriks Peran &amp; Hak Akses (RBAC)
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-light-primary-soft text-light-on-primary-soft font-label text-label-sm">
              6 Peran Aktif
            </span>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                    Peran Pengguna
                  </th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant text-right">
                    Akun
                  </th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                    Cakupan Akses
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {roles.map((r) => (
                  <tr key={r.name}>
                    <td className="py-3 px-3 font-title text-title-md">{r.name}</td>
                    <td className="py-3 px-3 font-mono text-mono-sm text-right tabular-nums">
                      {r.users}
                    </td>
                    <td className="py-3 px-3 font-body text-body-sm text-light-on-surface-variant">
                      {r.scope}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      </section>

      <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Backup &amp; Restore Data Lokal (.JSON)
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Unduh seluruh database operasional (santri, tahfidz, transaksi SPP, perizinan, PPDB) ke komputer lokal Anda atau pulihkan dari file backup.
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm flex-wrap">
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result === 'string') {
                  importBackupJson(reader.result);
                }
              };
              reader.readAsText(file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-surface border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">upload_file</span>
            <span>Impor File (.JSON)</span>
          </button>
          <button
            type="button"
            onClick={exportBackupJson}
            className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            <span>Ekspor Data Lokal (.JSON)</span>
          </button>
        </div>
      </article>
    </AppShell>
  );
};
