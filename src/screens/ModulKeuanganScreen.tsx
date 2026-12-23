import React, { useState } from 'react';
import { AppShell, SidebarNavItem } from '../components/AppShell';
import { useSiap } from '../context/SiapContext';
import { downloadCsvFile, downloadKwitansiHtml } from '../utils/exportLocal';

export const ModulKeuanganScreen: React.FC = () => {
  const {
    subTab,
    setSubTab,
    transaksiList,
    addTransaksi,
    updateTransaksiStatus,
    santriList,
    showToast,
  } = useSiap();

  const [showNewModal, setShowNewModal] = useState(false);
  const [santriNama, setSantriNama] = useState(santriList[0]?.nama || 'Ahmad Fauzan');
  const [jenisTagihan, setJenisTagihan] = useState('SPP Bulanan (Juni 2025)');
  const [nominal, setNominal] = useState(1500000);

  const activeTab =
    subTab === 'konfirmasi' ||
    subTab === 'invoice' ||
    subTab === 'laporan' ||
    subTab === 'reminder'
      ? subTab
      : 'tagihan';

  const navItems: SidebarNavItem[] = [
    {
      id: 'tagihan',
      label: 'Tagihan SPP & Infaq',
      icon: 'receipt_long',
      active: activeTab === 'tagihan',
      onClick: () => setSubTab('tagihan'),
    },
    {
      id: 'konfirmasi',
      label: 'Konfirmasi Pembayaran',
      icon: 'verified',
      active: activeTab === 'konfirmasi',
      onClick: () => setSubTab('konfirmasi'),
    },
    {
      id: 'invoice',
      label: 'Invoice & Kwitansi',
      icon: 'description',
      active: activeTab === 'invoice',
      onClick: () => setSubTab('invoice'),
    },
    {
      id: 'laporan',
      label: 'Laporan Keuangan',
      icon: 'bar_chart',
      active: activeTab === 'laporan',
      onClick: () => setSubTab('laporan'),
    },
    {
      id: 'reminder',
      label: 'Reminder Pembayaran',
      icon: 'notifications_active',
      active: activeTab === 'reminder',
      onClick: () => setSubTab('reminder'),
    },
  ];

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    const s = santriList.find((item) => item.nama === santriNama);
    const invNum = `INV-2025-0${515 + transaksiList.length}`;
    addTransaksi({
      noInvoice: invNum,
      santriNama,
      kelas: s?.kelas || 'XI IPA 1',
      jenisTagihan,
      nominal,
      tanggal: '23 Mei 2025',
      status: 'Belum Dibayar',
    });
    setShowNewModal(false);
  };

  const pendingConfirmCount = transaksiList.filter((t) => t.status === 'Verifikasi').length + 11;

  const badgeForStatus = (status: string) => {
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

  const visibleRows =
    activeTab === 'konfirmasi'
      ? transaksiList.filter((t) => t.status === 'Verifikasi')
      : activeTab === 'reminder'
        ? transaksiList.filter((t) => t.status === 'Tunggakan' || t.status === 'Belum Dibayar')
        : transaksiList;

  return (
    <AppShell
      profileName="Bendahara"
      profileSubtitle="Keuangan Pesantren"
      profileIcon="account_balance_wallet"
      navItems={navItems}
      navLabel="Menu Keuangan"
      bottomBoxTitle="Periode Tagihan"
      bottomBoxValue="Mei 2025"
      showBackToAdmin
      headerTitle="Modul Keuangan"
      headerSubtitle="Tagihan SPP, infaq, konfirmasi pembayaran, invoice, dan pengingat otomatis WhatsApp"
      headerActions={
        <div className="flex items-center gap-gutter-sm flex-wrap">
          <button
            type="button"
            onClick={() => {
              downloadCsvFile(
                'Transaksi_Keuangan_SPP_Misbahunnur',
                ['No. Invoice', 'Nama Santri', 'Kelas', 'Jenis Tagihan', 'Nominal (Rp)', 'Tanggal', 'Status'],
                visibleRows.map((t) => [
                  t.noInvoice,
                  t.santriNama,
                  t.kelas,
                  t.jenisTagihan,
                  t.nominal,
                  t.tanggal,
                  t.status,
                ])
              );
              showToast('Laporan transaksi SPP (.csv) berhasil diekspor ke file lokal.');
            }}
            className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-surface border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            <span>Ekspor CSV</span>
          </button>
          <button
            type="button"
            onClick={() =>
              showToast('Pengingat SPP otomatis telah dikirim ke 150 nomor WhatsApp wali santri.', 'info')
            }
            className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-surface border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">send</span>
            <span>Kirim Reminder SPP</span>
          </button>
          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>Buat Tagihan Baru</span>
          </button>
        </div>
      }
    >
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Total Pemasukan
          </span>
          <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
            Rp 535.250.000
          </p>
          <p className="font-label text-label-sm text-success tabular-nums">
            ↑ 8.5% dari bulan lalu
          </p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            SPP Lunas (Mei 2025)
          </span>
          <p className="font-headline text-headline-lg text-success tabular-nums">210 Santri</p>
          <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
            58.3% dari total santri
          </p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Tunggakan &amp; Belum Bayar
          </span>
          <p className="font-headline text-headline-lg text-warning tabular-nums">150 Santri</p>
          <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
            98 tunggakan • 52 belum bayar
          </p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Menunggu Konfirmasi
          </span>
          <p className="font-headline text-headline-lg text-info tabular-nums">
            {pendingConfirmCount} Bukti
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Transfer bank &amp; VA
          </p>
        </article>
      </section>

      <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
        <header className="flex items-center justify-between">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            {activeTab === 'konfirmasi'
              ? 'Verifikasi Bukti Transfer Masuk'
              : activeTab === 'reminder'
                ? 'Daftar Tagihan Menunggak & Reminder WhatsApp'
                : 'Transaksi & Tagihan SPP Terbaru'}
          </h2>
        </header>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">No. Invoice</th>
                <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Nama Santri</th>
                <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Jenis Tagihan</th>
                <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant text-right">Nominal</th>
                <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Tanggal</th>
                <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">Status</th>
                <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {visibleRows.map((tr) => (
                <tr key={tr.id}>
                  <td className="py-3 px-3 font-mono text-mono-sm tabular-nums">{tr.noInvoice}</td>
                  <td className="py-3 px-3 font-title text-title-md">{tr.santriNama}</td>
                  <td className="py-3 px-3 font-body text-body-sm">{tr.jenisTagihan}</td>
                  <td className="py-3 px-3 font-label text-label-md tabular-nums text-right">
                    Rp {tr.nominal.toLocaleString('id-ID')}
                  </td>
                  <td className="py-3 px-3 font-body text-body-sm tabular-nums">{tr.tanggal}</td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${badgeForStatus(
                        tr.status
                      )}`}
                    >
                      {tr.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    {tr.status !== 'Lunas' ? (
                      <button
                        type="button"
                        onClick={() => updateTransaksiStatus(tr.id, 'Lunas')}
                        className="px-2.5 py-1 rounded bg-light-primary-soft text-light-on-primary-soft font-label text-label-sm hover:bg-light-secondary-container"
                      >
                        Sahkan Lunas
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          downloadKwitansiHtml(tr);
                          showToast(`Kwitansi ${tr.noInvoice} berhasil diunduh ke file lokal.`);
                        }}
                        className="px-2.5 py-1 rounded border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container-low"
                      >
                        Unduh Kwitansi
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>

      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-light-surface border border-light-outline-variant rounded-md max-w-md w-full p-gutter-lg shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                Buat Tagihan SPP Baru
              </h3>
              <button type="button" onClick={() => setShowNewModal(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleCreateInvoice} className="mt-4 flex flex-col gap-3">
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
                <span className="font-label text-label-md">Jenis Tagihan</span>
                <input
                  type="text"
                  value={jenisTagihan}
                  onChange={(e) => setJenisTagihan(e.target.value)}
                  required
                  className="rounded border border-light-outline-variant px-3 py-2 text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Nominal (Rp)</span>
                <input
                  type="number"
                  step={50000}
                  value={nominal}
                  onChange={(e) => setNominal(Number(e.target.value))}
                  required
                  className="rounded border border-light-outline-variant px-3 py-2 text-body-md tabular-nums"
                />
              </label>
              <div className="flex justify-end gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-md"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md"
                >
                  Terbitkan Tagihan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
};
