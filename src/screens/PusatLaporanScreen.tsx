import React, { useState } from 'react';
import { AppShell, SidebarNavItem } from '../components/AppShell';
import { useSiap } from '../context/SiapContext';
import { downloadCsvFile } from '../utils/exportLocal';

interface ReportCardDef {
  id: string;
  kategori: 'Akademik' | 'Tahfidz' | 'Presensi' | 'Keuangan' | 'PPDB' | 'Kesantrian & SDM';
  group: 'akademik-tahfidz' | 'keuangan-ppdb' | 'kesantrian-sdm';
  badgeCls: string;
  title: string;
  desc: string;
}

const REPORT_CARDS: ReportCardDef[] = [
  {
    id: 'rep-akademik',
    kategori: 'Akademik',
    group: 'akademik-tahfidz',
    badgeCls: 'bg-light-primary-soft text-light-on-primary-soft',
    title: 'Laporan Akademik & Rapor',
    desc: 'Rekap nilai harian, UTS, UAS, dan peringkat kelas seluruh santri.',
  },
  {
    id: 'rep-tahfidz',
    kategori: 'Tahfidz',
    group: 'akademik-tahfidz',
    badgeCls: 'bg-success-container text-on-success-container',
    title: 'Laporan Capaian Tahfidz',
    desc: 'Rekap setoran hafalan, murajaah, dan pencapaian target per halaqah.',
  },
  {
    id: 'rep-presensi',
    kategori: 'Presensi',
    group: 'akademik-tahfidz',
    badgeCls: 'bg-info-container text-on-info-container',
    title: 'Laporan Presensi Santri',
    desc: 'Statistik kehadiran kelas dan halaqah beserta rekap izin dan sakit.',
  },
  {
    id: 'rep-keuangan',
    kategori: 'Keuangan',
    group: 'keuangan-ppdb',
    badgeCls: 'bg-warning-container text-on-warning-container',
    title: 'Laporan Pembayaran SPP',
    desc: 'Rekap pemasukan SPP, infaq, tunggakan, dan bukti transaksi terverifikasi.',
  },
  {
    id: 'rep-ppdb',
    kategori: 'PPDB',
    group: 'keuangan-ppdb',
    badgeCls: 'bg-violet-container text-on-violet-container',
    title: 'Laporan Penerimaan PPDB',
    desc: 'Jumlah pendaftar, kelulusan seleksi, dan rekap daftar ulang santri baru.',
  },
  {
    id: 'rep-kesantrian',
    kategori: 'Kesantrian & SDM',
    group: 'kesantrian-sdm',
    badgeCls: 'bg-danger-container text-on-danger-container',
    title: 'Laporan Pelanggaran & SDM',
    desc: 'Catatan pembinaan kedisiplinan santri serta rekap kehadiran guru/pegawai.',
  },
];

export const PusatLaporanScreen: React.FC = () => {
  const { showToast, santriList, setoranList, transaksiList, ppdbList, pegawaiList, exportBackupJson } =
    useSiap();
  const [catFilter, setCatFilter] = useState<'all' | ReportCardDef['group']>('all');
  const [periode, setPeriode] = useState('Mei 2025 (Semester Genap)');

  const navItems: SidebarNavItem[] = [
    {
      id: 'all',
      label: 'Semua Kategori Laporan',
      icon: 'folder_open',
      active: catFilter === 'all',
      onClick: () => setCatFilter('all'),
    },
    {
      id: 'akademik-tahfidz',
      label: 'Akademik & Tahfidz',
      icon: 'menu_book',
      active: catFilter === 'akademik-tahfidz',
      onClick: () => setCatFilter('akademik-tahfidz'),
    },
    {
      id: 'keuangan-ppdb',
      label: 'Pembayaran & PPDB',
      icon: 'payments',
      active: catFilter === 'keuangan-ppdb',
      onClick: () => setCatFilter('keuangan-ppdb'),
    },
    {
      id: 'kesantrian-sdm',
      label: 'Pelanggaran & SDM',
      icon: 'badge',
      active: catFilter === 'kesantrian-sdm',
      onClick: () => setCatFilter('kesantrian-sdm'),
    },
  ];

  const handleDownloadCsv = (rep: ReportCardDef) => {
    const filePrefix = `${rep.title.replace(/\s+/g, '_')}_${periode.slice(0, 8).replace(/\s+/g, '_')}`;
    if (rep.id === 'rep-tahfidz') {
      downloadCsvFile(
        filePrefix,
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
    } else if (rep.id === 'rep-keuangan') {
      downloadCsvFile(
        filePrefix,
        ['No. Invoice', 'Nama Santri', 'Kelas', 'Jenis Tagihan', 'Nominal (Rp)', 'Tanggal', 'Status'],
        transaksiList.map((t) => [
          t.noInvoice,
          t.santriNama,
          t.kelas,
          t.jenisTagihan,
          t.nominal,
          t.tanggal,
          t.status,
        ])
      );
    } else if (rep.id === 'rep-ppdb') {
      downloadCsvFile(
        filePrefix,
        ['No. Pendaftaran', 'Nama Calon Santri', 'Jenjang', 'Nama Wali', 'No. WhatsApp', 'Berkas', 'Jadwal Interview', 'Status'],
        ppdbList.map((p) => [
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
    } else if (rep.id === 'rep-kesantrian') {
      downloadCsvFile(
        filePrefix,
        ['NIP', 'Nama', 'Jabatan', 'Unit Kerja', 'Kehadiran', 'Status'],
        pegawaiList.map((p) => [p.nip, p.nama, p.jabatan, p.unit, p.kehadiran, p.status])
      );
    } else {
      downloadCsvFile(
        filePrefix,
        ['NIS', 'Nama Santri', 'Kelas', 'Program', 'Kamar', 'Wali', 'Hafalan (Hlm)', 'Juz', 'Nilai Tahfidz', 'Kehadiran (%)', 'Status SPP'],
        santriList.map((s) => [
          s.nis,
          s.nama,
          s.kelas,
          s.program,
          s.kamar,
          s.wali,
          s.hafalanHalaman,
          s.juzSelesai,
          s.nilaiTahfidz,
          `${s.kehadiranPersen}%`,
          s.statusSpp,
        ])
      );
    }
    showToast(`${rep.title} (.csv) berhasil diekspor ke file lokal.`);
  };

  const handleDownloadPdf = (rep: ReportCardDef) => {
    showToast(`Menyiapkan dokumen PDF ${rep.title} (${periode})...`, 'info');
    window.print();
  };

  const visibleCards = REPORT_CARDS.filter((c) =>
    catFilter === 'all' ? true : c.group === catFilter
  );

  return (
    <AppShell
      profileName="Pusat Laporan"
      profileSubtitle="Rekapitulasi & Ekspor"
      profileIcon="summarize"
      navItems={navItems}
      navLabel="Menu Laporan"
      bottomBoxTitle="Periode Laporan"
      bottomBoxValue="Mei 2025 / Genap"
      showBackToAdmin
      headerTitle="Pusat Laporan Terpadu"
      headerSubtitle="Unduh laporan resmi format PDF dan Excel untuk seluruh modul pesantren"
      headerActions={
        <div className="flex items-center gap-gutter-sm flex-wrap">
          <select
            value={periode}
            onChange={(e) => setPeriode(e.target.value)}
            aria-label="Pilih Periode Laporan"
            className="rounded bg-light-surface border border-light-outline-variant px-3 py-2 text-body-md"
          >
            <option>Mei 2025 (Semester Genap)</option>
            <option>April 2025</option>
            <option>Rekap Tahunan 2024/2025</option>
          </select>
          <button
            type="button"
            onClick={exportBackupJson}
            className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            <span>Backup Lokal (.JSON)</span>
          </button>
        </div>
      }
    >
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
        {visibleCards.map((rep) => (
          <article
            key={rep.id}
            className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-md h-full"
          >
            <div>
              <span
                className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${rep.badgeCls}`}
              >
                {rep.kategori}
              </span>
              <h2 className="font-headline text-headline-sm text-light-on-surface mt-2">
                {rep.title}
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                {rep.desc}
              </p>
            </div>
            <div className="flex items-center gap-gutter-sm pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => handleDownloadPdf(rep)}
                className="flex-1 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary transition-colors"
              >
                Unduh PDF
              </button>
              <button
                type="button"
                onClick={() => handleDownloadCsv(rep)}
                className="flex-1 py-2 rounded bg-light-surface border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low transition-colors"
              >
                Excel
              </button>
            </div>
          </article>
        ))}
      </section>
    </AppShell>
  );
};
