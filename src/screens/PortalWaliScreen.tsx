import React from 'react';
import { AppShell, SidebarNavItem } from '../components/AppShell';
import { useSiap } from '../context/SiapContext';

export const PortalWaliScreen: React.FC = () => {
  const {
    subTab,
    setSubTab,
    navigate,
    santriList,
    setoranList,
    nilaiList,
    transaksiList,
    pengumumanList,
  } = useSiap();

  const activeTab =
    subTab === 'progress-hafalan' ||
    subTab === 'nilai' ||
    subTab === 'presensi' ||
    subTab === 'pengumuman'
      ? subTab
      : 'dashboard';

  const santri = santriList.find((s) => s.nama === 'Ahmad Fauzan') || santriList[0];
  const mySetoran = setoranList.filter((st) => st.santriNama === 'Ahmad Fauzan');
  const myNilai = nilaiList.filter((n) => n.santriNama === 'Ahmad Fauzan');
  const myTransaksi = transaksiList.filter((t) => t.santriNama === 'Ahmad Fauzan');
  const juneInvoice =
    myTransaksi.find((t) => t.noInvoice === 'INV-2025-0601') || myTransaksi[0];

  const navItems: SidebarNavItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: 'home',
      active: activeTab === 'dashboard',
      onClick: () => setSubTab('dashboard'),
    },
    {
      id: 'progress-hafalan',
      label: 'Progress Hafalan',
      icon: 'menu_book',
      active: activeTab === 'progress-hafalan',
      onClick: () => setSubTab('progress-hafalan'),
    },
    {
      id: 'nilai',
      label: 'Nilai Akademik',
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
      id: 'pembayaran-wali',
      label: 'Pembayaran & Riwayat',
      icon: 'payments',
      active: false,
      onClick: () => navigate('pembayaran-wali'),
    },
    {
      id: 'pengumuman',
      label: 'Pengumuman',
      icon: 'campaign',
      active: activeTab === 'pengumuman',
      onClick: () => setSubTab('pengumuman'),
    },
  ];

  const badgeForKat = (kat: string) => {
    switch (kat) {
      case 'Tahfidz':
        return 'bg-violet-container text-on-violet-container';
      case 'Keuangan':
        return 'bg-warning-container text-on-warning-container';
      case 'Umum':
        return 'bg-success-container text-on-success-container';
      default:
        return 'bg-info-container text-on-info-container';
    }
  };

  return (
    <AppShell
      profileName={santri?.wali || 'H. Hendra Wijaya'}
      profileSubtitle={`Wali dari ${santri?.nama || 'Ahmad Fauzan'}`}
      profileIcon="family_restroom"
      navItems={navItems}
      navLabel="Menu Wali Santri"
      bottomBoxTitle="Kelas Ananda"
      bottomBoxValue={`${santri?.kelas || 'XI IPA 1'} • Asrama Al-Farabi`}
      headerTitle="Portal Wali Santri"
      headerSubtitle="Pantau perkembangan tahfidz, nilai akademik, kehadiran, dan administrasi keuangan putra/putri Anda"
      headerActions={
        <div className="flex items-center gap-gutter-sm">
          <span className="px-3 py-1.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
            SPP Mei 2025: Lunas
          </span>
          <button
            type="button"
            onClick={() => navigate('pembayaran-wali')}
            className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-sm hover:bg-light-primary whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[16px]">payments</span>
            <span>Bayar SPP Juni</span>
          </button>
        </div>
      }
    >
      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Total Hafalan Ananda
          </span>
          <p className="font-headline text-headline-lg text-light-primary-container tabular-nums">
            {santri?.juzSelesai ?? 29} Juz ({santri?.hafalanHalaman ?? 589} Hlm)
          </p>
          <p className="font-body text-body-sm text-success">
            Setoran terakhir: {mySetoran[0]?.juzSurah.split('—')[1]?.trim() || 'QS. Al-Mulk'}
          </p>
        </article>

        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Rata-rata Nilai Akademik
          </span>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">91,4</p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Peringkat 2 di Kelas {santri?.kelas || 'XI IPA 1'}
          </p>
        </article>

        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Kehadiran Semester Ini
          </span>
          <p className="font-headline text-headline-lg text-success tabular-nums">
            {(santri?.kehadiranPersen ?? 98.5).toFixed(1).replace('.', ',')}%
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            0 alpa • 2 izin sakit
          </p>
        </article>

        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Tagihan Berikutnya
          </span>
          <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
            Rp {(juneInvoice?.nominal ?? 1500000).toLocaleString('id-ID')}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            {juneInvoice?.status === 'Lunas'
              ? 'SPP Juni 2025 (Lunas)'
              : juneInvoice?.status === 'Verifikasi'
                ? 'SPP Juni 2025 (Menunggu Verifikasi)'
                : 'SPP Juni 2025 (buka 25 Mei)'}
          </p>
        </article>
      </section>

      {activeTab === 'dashboard' && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md items-stretch">
          <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Riwayat Setoran Hafalan Terbaru
              </h2>
              <button
                type="button"
                onClick={() => setSubTab('progress-hafalan')}
                className="font-label text-label-sm text-light-primary-container hover:underline"
              >
                Lihat Semua
              </button>
            </header>
            <ul className="divide-y divide-light-outline-variant">
              {mySetoran.slice(0, 3).map((st) => (
                <li
                  key={st.id}
                  className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-gutter-sm"
                >
                  <div>
                    <p className="font-title text-title-md">{st.juzSurah}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {st.ustadz} • {st.tanggal}
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums shrink-0">
                    {st.jenis === 'Murajaah' ? 'Lancar' : 'Mumtaz'} ({st.nilai})
                  </span>
                </li>
              ))}
            </ul>
          </article>

          <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Riwayat Pembayaran &amp; Pengumuman
              </h2>
              <button
                type="button"
                onClick={() => navigate('pembayaran-wali')}
                className="font-label text-label-sm text-light-primary-container hover:underline"
              >
                Kelola Tagihan
              </button>
            </header>
            <ul className="divide-y divide-light-outline-variant">
              {myTransaksi
                .filter((t) => t.status === 'Lunas')
                .slice(0, 2)
                .map((tr) => (
                  <li
                    key={tr.id}
                    className="py-2.5 first:pt-0 flex items-center justify-between gap-gutter-sm"
                  >
                    <div>
                      <p className="font-title text-title-md">{tr.jenisTagihan}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {tr.noInvoice} • {tr.tanggal}
                      </p>
                    </div>
                    <span className="font-label text-label-md text-success tabular-nums shrink-0">
                      Rp {tr.nominal.toLocaleString('id-ID')} ({tr.status})
                    </span>
                  </li>
                ))}
              <li className="py-2.5 last:pb-0 flex items-center justify-between gap-gutter-sm">
                <div>
                  <p className="font-title text-title-md">Pengumuman: Jadwal UAS Genap</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Dilaksanakan 2 – 10 Juni 2025
                  </p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-info-container text-on-info-container font-label text-label-sm shrink-0">
                  Akademik
                </span>
              </li>
            </ul>
          </article>
        </section>
      )}

      {activeTab === 'progress-hafalan' && (
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
          <header>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Perkembangan Hafalan Al-Qur'an — {santri?.nama}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Pembina Halaqah: Ust. H. Ahmad Syafiq, Lc. • Total {santri?.hafalanHalaman} halaman (
              {santri?.juzSelesai} Juz selesai)
            </p>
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
                    Jenis Setoran
                  </th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                    Jumlah
                  </th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                    Penilaian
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
                    <td className="py-3 px-3">
                      <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums">
                        {st.predikat} ({st.nilai})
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
          <header>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Nilai Akademik Ananda ({santri?.kelas})
            </h2>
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
              Laporan Kehadiran Semester Genap 2024/2025
            </h2>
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

      {activeTab === 'pengumuman' && (
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
          <header>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Pengumuman Resmi Pesantren
            </h2>
          </header>
          <ul className="divide-y divide-light-outline-variant">
            {pengumumanList.map((pg) => (
              <li
                key={pg.id}
                className="py-3 first:pt-0 last:pb-0 flex flex-wrap items-start justify-between gap-gutter-sm"
              >
                <div>
                  <p className="font-title text-title-md text-light-on-surface">{pg.judul}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                    {pg.isi}
                  </p>
                </div>
                <div className="flex items-center gap-gutter-sm shrink-0">
                  <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    {pg.tanggal}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${badgeForKat(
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
      )}
    </AppShell>
  );
};
