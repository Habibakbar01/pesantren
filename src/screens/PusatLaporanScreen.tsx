import React, { useState } from 'react';
import { AppShell, SidebarNavItem } from '../components/AppShell';
import { useSiap } from '../context/SiapContext';
import { extractErrorMessage } from '../lib/constants';
import {
  listNilaiRapor,
  listPegawai,
  listPelanggaran,
  listPpdb,
  listSantri,
  listSetoran,
  listTransaksi,
} from '../services/pesantrenService';
import { downloadCsvFile, downloadJsonFile } from '../utils/exportLocal';

interface ReportCardDef {
  id: string;
  kategori: 'Akademik' | 'Tahfidz' | 'Keuangan' | 'PPDB' | 'Kesantrian' | 'SDM';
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
    desc: 'Rekap nilai UTS, UAS, akhir, dan predikat seluruh santri.',
  },
  {
    id: 'rep-tahfidz',
    kategori: 'Tahfidz',
    group: 'akademik-tahfidz',
    badgeCls: 'bg-success-container text-on-success-container',
    title: 'Laporan Capaian Tahfidz',
    desc: 'Rekap setoran hafalan, murajaah, dan pencapaian target per santri.',
  },
  {
    id: 'rep-keuangan',
    kategori: 'Keuangan',
    group: 'keuangan-ppdb',
    badgeCls: 'bg-warning-container text-on-warning-container',
    title: 'Laporan Pembayaran SPP',
    desc: 'Rekap pemasukan SPP, infaq, tunggakan, dan verifikasi transfer.',
  },
  {
    id: 'rep-ppdb',
    kategori: 'PPDB',
    group: 'keuangan-ppdb',
    badgeCls: 'bg-violet-container text-on-violet-container',
    title: 'Laporan Penerimaan PPDB',
    desc: 'Daftar pendaftar, status seleksi, berkas, dan jadwal interview.',
  },
  {
    id: 'rep-kesantrian',
    kategori: 'Kesantrian',
    group: 'kesantrian-sdm',
    badgeCls: 'bg-danger-container text-on-danger-container',
    title: 'Laporan Kedisiplinan Santri',
    desc: 'Catatan pelanggaran, poin, dan progres pembinaan santri.',
  },
  {
    id: 'rep-sdm',
    kategori: 'SDM',
    group: 'kesantrian-sdm',
    badgeCls: 'bg-info-container text-on-info-container',
    title: 'Laporan SDM & Pegawai',
    desc: 'Direktori ustadz, guru, musyrif, unit kerja, dan kehadiran.',
  },
];

export const PusatLaporanScreen: React.FC = () => {
  const { showToast } = useSiap();
  const [catFilter, setCatFilter] = useState<'all' | ReportCardDef['group']>('all');
  const [exportingId, setExportingId] = useState<string | null>(null);

  const navItems: SidebarNavItem[] = [
    { id: 'all', label: 'Semua Kategori Laporan', icon: 'folder_open', active: catFilter === 'all', onClick: () => setCatFilter('all') },
    { id: 'akademik-tahfidz', label: 'Akademik & Tahfidz', icon: 'menu_book', active: catFilter === 'akademik-tahfidz', onClick: () => setCatFilter('akademik-tahfidz') },
    { id: 'keuangan-ppdb', label: 'Pembayaran & PPDB', icon: 'payments', active: catFilter === 'keuangan-ppdb', onClick: () => setCatFilter('keuangan-ppdb') },
    { id: 'kesantrian-sdm', label: 'Kesantrian & SDM', icon: 'badge', active: catFilter === 'kesantrian-sdm', onClick: () => setCatFilter('kesantrian-sdm') },
  ];

  const handleExport = async (id: string) => {
    setExportingId(id);
    try {
      if (id === 'rep-akademik') {
        const rows = await listNilaiRapor();
        downloadCsvFile(
          'Laporan_Nilai_Rapor',
          ['Santri', 'Kelas', 'Mapel', 'UTS', 'UAS', 'Akhir', 'Predikat'],
          rows.map((r) => [r.santriNama, r.kelas, r.mapel, r.uts, r.uas, r.akhir, r.predikat])
        );
      } else if (id === 'rep-tahfidz') {
        const res = await listSetoran({ limit: 500 });
        downloadCsvFile(
          'Laporan_Setoran_Tahfidz',
          ['Santri', 'Kelas', 'Juz/Surah', 'Jenis', 'Halaman', 'Predikat', 'Nilai', 'Ustadz', 'Tanggal'],
          res.data.map((r) => [r.santriNama, r.kelas, r.juzSurah, r.jenis, r.halaman, r.predikat, r.nilai, r.ustadz, r.tanggal])
        );
      } else if (id === 'rep-keuangan') {
        const res = await listTransaksi({ limit: 500 });
        downloadCsvFile(
          'Laporan_Keuangan_SPP',
          ['Invoice', 'Santri', 'Kelas', 'Jenis Tagihan', 'Nominal', 'Tanggal', 'Status'],
          res.data.map((r) => [r.noInvoice, r.santriNama, r.kelas, r.jenisTagihan, r.nominal, r.tanggal, r.status])
        );
      } else if (id === 'rep-ppdb') {
        const res = await listPpdb({ limit: 500 });
        downloadCsvFile(
          'Laporan_PPDB',
          ['No Pendaftaran', 'Nama', 'Jenjang', 'Wali', 'WA', 'Berkas', 'Interview', 'Status'],
          res.data.map((r) => [r.noPendaftaran, r.nama, r.jenjang, r.namaWali, r.noWa, r.berkas, r.jadwalInterview, r.status])
        );
      } else if (id === 'rep-kesantrian') {
        const rows = await listPelanggaran();
        downloadCsvFile(
          'Laporan_Kedisiplinan',
          ['Santri', 'Kelas', 'Kategori', 'Deskripsi', 'Poin', 'Pembinaan', 'Tanggal', 'Status'],
          rows.map((r) => [r.santriNama, r.kelas, r.kategori, r.deskripsi, r.poin, r.pembinaan, r.tanggal, r.status])
        );
      } else if (id === 'rep-sdm') {
        const res = await listPegawai({ limit: 500 });
        downloadCsvFile(
          'Laporan_SDM',
          ['NIP', 'Nama', 'Jabatan', 'Unit', 'Kehadiran', 'Status'],
          res.data.map((r) => [r.nip, r.nama, r.jabatan, r.unit, r.kehadiran, r.status])
        );
      }
      showToast('Laporan CSV berhasil diekspor dari database.');
    } catch (err) {
      showToast(extractErrorMessage(err), 'warning');
    } finally {
      setExportingId(null);
    }
  };

  const handleExportAllJson = async () => {
    setExportingId('all-json');
    try {
      const [santri, setoran, transaksi, ppdb, pegawai] = await Promise.all([
        listSantri({ limit: 500 }),
        listSetoran({ limit: 500 }),
        listTransaksi({ limit: 500 }),
        listPpdb({ limit: 500 }),
        listPegawai({ limit: 500 }),
      ]);
      downloadJsonFile(`SIAP-Padu_Snapshot_${new Date().toISOString().slice(0, 10)}.json`, {
        exportedAt: new Date().toISOString(),
        santri: santri.data,
        setoran: setoran.data,
        transaksi: transaksi.data,
        ppdb: ppdb.data,
        pegawai: pegawai.data,
      });
      showToast('Snapshot backup JSON berhasil diunduh.');
    } catch (err) {
      showToast(extractErrorMessage(err), 'warning');
    } finally {
      setExportingId(null);
    }
  };

  const visibleCards =
    catFilter === 'all' ? REPORT_CARDS : REPORT_CARDS.filter((c) => c.group === catFilter);

  return (
    <AppShell
      profileName="Administrator"
      profileSubtitle="Pusat Ekspor & Laporan"
      profileIcon="assessment"
      navItems={navItems}
      navLabel="Menu Laporan"
      bottomBoxTitle="Sumber Data"
      bottomBoxValue="PostgreSQL Live"
      showBackToAdmin
      headerTitle="Pusat Laporan & Ekspor"
      headerSubtitle="Unduh laporan resmi langsung dari database Supabase dalam format CSV atau JSON"
      headerActions={
        <button
          type="button"
          disabled={exportingId !== null}
          onClick={() => void handleExportAllJson()}
          className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">download</span>
          <span>{exportingId === 'all-json' ? 'Menyiapkan...' : 'Ekspor Snapshot JSON'}</span>
        </button>
      }
    >
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
        {visibleCards.map((card) => (
          <article
            key={card.id}
            className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-md"
          >
            <div className="flex flex-col gap-2">
              <span
                className={`self-start px-2.5 py-0.5 rounded-full font-label text-label-sm ${card.badgeCls}`}
              >
                {card.kategori}
              </span>
              <h2 className="font-headline text-headline-sm text-light-on-surface">{card.title}</h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">{card.desc}</p>
            </div>
            <button
              type="button"
              disabled={exportingId !== null}
              onClick={() => void handleExport(card.id)}
              className="w-full py-2 rounded border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[18px]">file_download</span>
              <span>{exportingId === card.id ? 'Mengekspor...' : 'Unduh CSV'}</span>
            </button>
          </article>
        ))}
      </section>
    </AppShell>
  );
};
