import React from 'react';
import { AppShell, SidebarNavItem } from '../components/AppShell';
import { useSiap } from '../context/SiapContext';

export const PortalSantriScreen: React.FC = () => {
  const {
    subTab,
    setSubTab,
    santriList,
    setoranList,
    jadwalList,
    nilaiList,
    transaksiList,
    showToast,
  } = useSiap();

  const activeTab =
    subTab === 'jadwal' ||
    subTab === 'hafalan' ||
    subTab === 'nilai' ||
    subTab === 'presensi' ||
    subTab === 'tagihan' ||
    subTab === 'profil'
      ? subTab
      : 'dashboard';

  const santri = santriList.find((s) => s.nama === 'Ahmad Fauzan') || santriList[0];
  const mySetoran = setoranList.filter((st) => st.santriNama === 'Ahmad Fauzan');
  const myNilai = nilaiList.filter((n) => n.santriNama === 'Ahmad Fauzan');
  const myJadwal = jadwalList.filter((j) => j.kelas === 'XI IPA 1');
  const myTransaksi = transaksiList.filter((t) => t.santriNama === 'Ahmad Fauzan');

  const navItems: SidebarNavItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: 'home',
      active: activeTab === 'dashboard',
      onClick: () => setSubTab('dashboard'),
    },
    {
      id: 'jadwal',
      label: 'Jadwal Pelajaran',
      icon: 'calendar_month',
      active: activeTab === 'jadwal',
      onClick: () => setSubTab('jadwal'),
    },
    {
      id: 'hafalan',
      label: 'Hafalan & Setoran',
      icon: 'menu_book',
      active: activeTab === 'hafalan',
      onClick: () => setSubTab('hafalan'),
    },
    {
      id: 'nilai',
      label: 'Nilai & Rapor',
      icon: 'grading',
      active: activeTab === 'nilai',
      onClick: () => setSubTab('nilai'),
    },
    {
      id: 'presensi',
      label: 'Presensi',
      icon: 'how_to_reg',
      active: activeTab === 'presensi',
      onClick: () => setSubTab('presensi'),
    },
    {
      id: 'tagihan',
      label: 'Tagihan SPP',
      icon: 'receipt_long',
      active: activeTab === 'tagihan',
      onClick: () => setSubTab('tagihan'),
    },
    {
      id: 'profil',
      label: 'Profil Santri',
      icon: 'account_circle',
      active: activeTab === 'profil',
      onClick: () => setSubTab('profil'),
    },
  ];

  const statusBadge = (status: string) => {
    switch (status) {
      case 'Lunas':
        return 'bg-success-container text-on-success-container';
      case 'Verifikasi':
        return 'bg-info-container text-on-info-container';
      case 'Tunggakan':
        return 'bg-warning-container text-on-warning-container';
      default:
        return 'bg-danger-container text-on-danger-container';
    }
  };

  return (
    <AppShell
      profileName={santri?.nama || 'Ahmad Fauzan'}
      profileSubtitle={`NIS ${santri?.nis || '202501001'} • ${santri?.kelas || 'XI IPA 1'}`}
      profileIcon="person"
      navItems={navItems}
      navLabel="Menu Santri"
      bottomBoxTitle="Kamar Asrama"
      bottomBoxValue={santri?.kamar || 'Al-Farabi 02'}
      headerTitle="Portal Santri"
      headerSubtitle={`Assalamu'alaikum, ${santri?.nama || 'Ahmad Fauzan'} — Jadwal belajar, capaian hafalan, nilai, dan informasi pribadi`}
      headerActions={
        <span className="px-3 py-1.5 rounded bg-light-primary-soft text-light-on-primary-soft font-label text-label-sm">
          Target Bulan Ini: 20/20 Halaman (100%)
        </span>
      }
    >
      {/* 4 KPI Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Capaian Tahfidz
          </span>
          <p className="font-headline text-headline-lg text-light-primary-container tabular-nums">
            {santri?.hafalanHalaman ?? 589} Halaman
          </p>
          <p className="font-body text-body-sm text-success">
            {santri?.juzSelesai ?? 29} Juz selesai • Nilai{' '}
            {(santri?.nilaiTahfidz ?? 97.8).toFixed(1).replace('.', ',')}
          </p>
        </article>

        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Jadwal Hari Ini
          </span>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {myJadwal.length} Sesi
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Tahfidz Subuh + {Math.max(0, myJadwal.length - 1)} Mapel
          </p>
        </article>

        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Presensi Semester
          </span>
          <p className="font-headline text-headline-lg text-success tabular-nums">
            {(santri?.kehadiranPersen ?? 98.5).toFixed(1).replace('.', ',')}%
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Hadir penuh pekan ini
          </p>
        </article>

        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Status Tagihan
          </span>
          <p className="font-headline text-headline-lg text-success">Lunas</p>
          <p className="font-body text-body-sm text-light-on-surface-variant">Periode Mei 2025</p>
        </article>
      </section>

      {activeTab === 'dashboard' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch">
          <article className="lg:col-span-7 bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Jadwal Pelajaran &amp; Halaqah Hari Ini
              </h2>
              <button
                type="button"
                onClick={() => setSubTab('jadwal')}
                className="font-label text-label-sm text-light-primary-container hover:underline"
              >
                Lihat Semua
              </button>
            </header>
            <ul className="divide-y divide-light-outline-variant">
              <li className="py-2.5 first:pt-0 flex items-center justify-between gap-gutter-sm">
                <div>
                  <p className="font-title text-title-md">Halaqah Tahfidz Pagi (Setoran Baru)</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Masjid Utama • Ust. H. Ahmad Syafiq
                  </p>
                </div>
                <span className="font-mono text-mono-sm text-light-primary-container tabular-nums shrink-0">
                  05:30 – 06:45
                </span>
              </li>
              <li className="py-2.5 flex items-center justify-between gap-gutter-sm">
                <div>
                  <p className="font-title text-title-md">Tafsir Al-Qur'an (Jalalain)</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    R. Khadijah 02 • Ust. H. Ahmad Syafiq
                  </p>
                </div>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums shrink-0">
                  07:30 – 09:00
                </span>
              </li>
              <li className="py-2.5 last:pb-0 flex items-center justify-between gap-gutter-sm">
                <div>
                  <p className="font-title text-title-md">Matematika Wajib</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    R. Ibnu Sina 01 • Bpk. Ridwan Kamil
                  </p>
                </div>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums shrink-0">
                  09:15 – 10:45
                </span>
              </li>
            </ul>
          </article>

          <article className="lg:col-span-5 bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Profil Singkat Santri
              </h2>
              <button
                type="button"
                onClick={() => setSubTab('profil')}
                className="font-label text-label-sm text-light-primary-container hover:underline"
              >
                Detail
              </button>
            </header>
            <dl className="divide-y divide-light-outline-variant">
              <div className="py-2 flex justify-between gap-2">
                <dt className="font-body text-body-sm text-light-on-surface-variant">
                  Nama Lengkap
                </dt>
                <dd className="font-label text-label-md">{santri?.nama || 'Ahmad Fauzan'}</dd>
              </div>
              <div className="py-2 flex justify-between gap-2">
                <dt className="font-body text-body-sm text-light-on-surface-variant">NIS</dt>
                <dd className="font-mono text-mono-sm tabular-nums">
                  {santri?.nis || '202501001'}
                </dd>
              </div>
              <div className="py-2 flex justify-between gap-2">
                <dt className="font-body text-body-sm text-light-on-surface-variant">
                  Kelas / Program
                </dt>
                <dd className="font-label text-label-md">
                  {santri?.kelas || 'XI IPA 1'} ({santri?.program || 'Tahfidz Reguler'})
                </dd>
              </div>
              <div className="py-2 flex justify-between gap-2">
                <dt className="font-body text-body-sm text-light-on-surface-variant">Wali Santri</dt>
                <dd className="font-label text-label-md">
                  {santri?.wali || 'H. Hendra Wijaya'}
                </dd>
              </div>
            </dl>
          </article>
        </section>
      )}

      {activeTab === 'jadwal' && (
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Jadwal Pelajaran &amp; Halaqah — Kelas {santri?.kelas || 'XI IPA 1'}
            </h2>
            <span className="font-label text-label-sm text-light-primary-container">
              Hari Jum'at
            </span>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                    Waktu
                  </th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                    Mata Pelajaran / Halaqah
                  </th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                    Pengajar / Ustadz
                  </th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                    Ruang
                  </th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {myJadwal.map((j) => (
                  <tr key={j.id}>
                    <td className="py-3 px-3 font-mono text-mono-sm tabular-nums">{j.jam}</td>
                    <td className="py-3 px-3 font-title text-title-md">{j.mapel}</td>
                    <td className="py-3 px-3 font-body text-body-sm">{j.pengajar}</td>
                    <td className="py-3 px-3 font-body text-body-sm">{j.ruang}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                          j.status === 'Selesai'
                            ? 'bg-success-container text-on-success-container'
                            : j.status === 'Berlangsung'
                              ? 'bg-info-container text-on-info-container'
                              : 'bg-light-surface-container text-light-on-surface-variant'
                        }`}
                      >
                        {j.status || 'Terjadwal'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      )}

      {activeTab === 'hafalan' && (
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
          <header className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Riwayat Hafalan &amp; Setoran Al-Qur'an
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Total capaian saat ini: {santri?.hafalanHalaman ?? 589} halaman ({santri?.juzSelesai ?? 29} Juz selesai)
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
              Target Bulan Mei Tercapai 100%
            </span>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                    Tanggal
                  </th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                    Juz &amp; Surah
                  </th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                    Jenis
                  </th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                    Jumlah
                  </th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                    Ustadz Penguji
                  </th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                    Predikat
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {mySetoran.map((st) => (
                  <tr key={st.id}>
                    <td className="py-3 px-3 font-body text-body-sm tabular-nums">{st.tanggal}</td>
                    <td className="py-3 px-3 font-title text-title-md">{st.juzSurah}</td>
                    <td className="py-3 px-3 font-label text-label-sm">{st.jenis}</td>
                    <td className="py-3 px-3 font-body text-body-sm tabular-nums">
                      {st.halaman} Halaman
                    </td>
                    <td className="py-3 px-3 font-body text-body-sm">{st.ustadz}</td>
                    <td className="py-3 px-3">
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

      {activeTab === 'nilai' && (
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Nilai Akademik &amp; Rapor Sementara
            </h2>
            <button
              type="button"
              onClick={() =>
                showToast('Pratinjau Transkrip Nilai Sementara disiapkan untuk diunduh.', 'info')
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container-low"
            >
              <span className="material-symbols-outlined text-[16px]">print</span>
              <span>Cetak Rapor</span>
            </button>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                    Mata Pelajaran
                  </th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant text-right">
                    UTS
                  </th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant text-right">
                    UAS
                  </th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant text-right">
                    Nilai Akhir
                  </th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                    Predikat
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {myNilai.map((n) => (
                  <tr key={n.id}>
                    <td className="py-3 px-3 font-title text-title-md">{n.mapel}</td>
                    <td className="py-3 px-3 font-mono text-mono-sm text-right tabular-nums">
                      {n.uts}
                    </td>
                    <td className="py-3 px-3 font-mono text-mono-sm text-right tabular-nums">
                      {n.uas}
                    </td>
                    <td className="py-3 px-3 font-label text-label-md text-right tabular-nums text-light-primary-container">
                      {n.akhir}
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                        {n.predikat}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      )}

      {activeTab === 'presensi' && (
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
          <header>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Rekap Presensi Kelas &amp; Halaqah
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Semester Genap 2024/2025 — Kehadiran {santri?.kehadiranPersen ?? 98.5}%
            </p>
          </header>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md">
            <div className="p-gutter-md rounded-md bg-success-container/40 border border-light-outline-variant">
              <p className="font-label text-label-sm text-on-success-container">Hadir</p>
              <p className="font-headline text-headline-lg text-success tabular-nums">128 Hari</p>
            </div>
            <div className="p-gutter-md rounded-md bg-info-container/40 border border-light-outline-variant">
              <p className="font-label text-label-sm text-on-info-container">Izin</p>
              <p className="font-headline text-headline-lg text-info tabular-nums">0 Hari</p>
            </div>
            <div className="p-gutter-md rounded-md bg-warning-container/40 border border-light-outline-variant">
              <p className="font-label text-label-sm text-on-warning-container">Sakit</p>
              <p className="font-headline text-headline-lg text-warning tabular-nums">2 Hari</p>
            </div>
            <div className="p-gutter-md rounded-md bg-danger-container/40 border border-light-outline-variant">
              <p className="font-label text-label-sm text-on-danger-container">Alpa</p>
              <p className="font-headline text-headline-lg text-danger tabular-nums">0 Hari</p>
            </div>
          </div>
        </article>
      )}

      {activeTab === 'tagihan' && (
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
          <header>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Informasi Tagihan SPP
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Pembayaran dikelola melalui Portal Wali Santri (VA BSI: 9001 2025 0100 1)
            </p>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                    No. Invoice
                  </th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                    Keterangan
                  </th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant text-right">
                    Nominal
                  </th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {myTransaksi.map((tr) => (
                  <tr key={tr.id}>
                    <td className="py-3 px-3 font-mono text-mono-sm tabular-nums">{tr.noInvoice}</td>
                    <td className="py-3 px-3 font-title text-title-md">{tr.jenisTagihan}</td>
                    <td className="py-3 px-3 font-label text-label-md text-right tabular-nums">
                      Rp {tr.nominal.toLocaleString('id-ID')}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${statusBadge(
                          tr.status
                        )}`}
                      >
                        {tr.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      )}

      {activeTab === 'profil' && (
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-sm">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Biodata Lengkap Santri
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
              Status: Santri Aktif
            </span>
          </header>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-gutter-lg gap-y-2">
            <div className="py-2 border-b border-light-outline-variant flex justify-between">
              <dt className="text-body-sm text-light-on-surface-variant">Nama Lengkap</dt>
              <dd className="font-label text-label-md">{santri?.nama || 'Ahmad Fauzan'}</dd>
            </div>
            <div className="py-2 border-b border-light-outline-variant flex justify-between">
              <dt className="text-body-sm text-light-on-surface-variant">NIS / NISN</dt>
              <dd className="font-mono text-mono-sm tabular-nums">
                {santri?.nis || '202501001'} / 0084912301
              </dd>
            </div>
            <div className="py-2 border-b border-light-outline-variant flex justify-between">
              <dt className="text-body-sm text-light-on-surface-variant">Kelas / Program</dt>
              <dd className="font-label text-label-md">
                {santri?.kelas || 'XI IPA 1'} ({santri?.program || 'Tahfidz Reguler'})
              </dd>
            </div>
            <div className="py-2 border-b border-light-outline-variant flex justify-between">
              <dt className="text-body-sm text-light-on-surface-variant">Kamar Asrama</dt>
              <dd className="font-label text-label-md">{santri?.kamar || 'Al-Farabi 02'}</dd>
            </div>
            <div className="py-2 border-b border-light-outline-variant flex justify-between">
              <dt className="text-body-sm text-light-on-surface-variant">Wali Santri</dt>
              <dd className="font-label text-label-md">{santri?.wali || 'H. Hendra Wijaya'}</dd>
            </div>
            <div className="py-2 border-b border-light-outline-variant flex justify-between">
              <dt className="text-body-sm text-light-on-surface-variant">Pembina Halaqah</dt>
              <dd className="font-label text-label-md">Ust. H. Ahmad Syafiq, Lc.</dd>
            </div>
          </dl>
        </article>
      )}
    </AppShell>
  );
};
