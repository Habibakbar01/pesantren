import React, { useRef, useState } from 'react';
import { AppShell, SidebarNavItem } from '../components/AppShell';
import { useSiap } from '../context/SiapContext';

export const PembayaranWaliScreen: React.FC = () => {
  const { navigate, transaksiList, updateTransaksiStatus, showToast } = useSiap();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const myTransaksi = transaksiList.filter((t) => t.santriNama === 'Ahmad Fauzan');
  const activeInvoice =
    myTransaksi.find((t) => t.noInvoice === 'INV-2025-0601') || myTransaksi[0];

  const [tanggalTransfer, setTanggalTransfer] = useState(
    activeInvoice?.tanggalTransfer || '2025-05-23'
  );
  const [fileName, setFileName] = useState<string>('');
  const [catatan, setCatatan] = useState('');

  const vaNumber = '9001 2025 0100 1';

  const navItems: SidebarNavItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: 'home',
      active: false,
      onClick: () => navigate('portal-wali', 'dashboard'),
    },
    {
      id: 'progress-hafalan',
      label: 'Progress Hafalan',
      icon: 'menu_book',
      active: false,
      onClick: () => navigate('portal-wali', 'progress-hafalan'),
    },
    {
      id: 'pembayaran-spp',
      label: 'Pembayaran SPP',
      icon: 'payments',
      active: true,
      onClick: () => navigate('pembayaran-wali'),
    },
    {
      id: 'pengumuman',
      label: 'Pengumuman',
      icon: 'campaign',
      active: false,
      onClick: () => navigate('portal-wali', 'pengumuman'),
    },
  ];

  const handleCopyVa = async () => {
    try {
      await navigator.clipboard.writeText(vaNumber.replace(/\s+/g, ''));
      showToast(`Nomor Virtual Account ${vaNumber} berhasil disalin.`);
    } catch {
      showToast(`Nomor Virtual Account: ${vaNumber}`, 'info');
    }
  };

  const handleSubmitConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeInvoice) return;
    updateTransaksiStatus(activeInvoice.id, 'Verifikasi', {
      tanggalTransfer,
      catatan: catatan.trim() || (fileName ? `Bukti: ${fileName}` : 'Bukti transfer diunggah'),
    });
  };

  const statusPill = () => {
    if (!activeInvoice) return null;
    if (activeInvoice.status === 'Lunas') {
      return (
        <span className="px-3 py-1.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
          Tagihan Juni 2025 Lunas
        </span>
      );
    }
    if (activeInvoice.status === 'Verifikasi') {
      return (
        <span className="px-3 py-1.5 rounded-full bg-info-container text-on-info-container font-label text-label-sm">
          Menunggu Verifikasi Bendahara
        </span>
      );
    }
    return (
      <span className="px-3 py-1.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">
        1 Tagihan Juni 2025 Menunggu
      </span>
    );
  };

  const invoiceBadgeClass = (status: string) => {
    switch (status) {
      case 'Lunas':
        return 'bg-success-container text-on-success-container';
      case 'Verifikasi':
        return 'bg-info-container text-on-info-container';
      case 'Tunggakan':
        return 'bg-danger-container text-on-danger-container';
      default:
        return 'bg-warning-container text-on-warning-container';
    }
  };

  return (
    <AppShell
      profileName="H. Hendra Wijaya"
      profileSubtitle="Wali dari Ahmad Fauzan"
      profileIcon="family_restroom"
      navItems={navItems}
      navLabel="Menu Wali Santri"
      bottomBoxTitle="Virtual Account BSI"
      bottomBoxValue={vaNumber}
      headerTitle="Pembayaran & Konfirmasi SPP"
      headerSubtitle="Lihat tagihan aktif, salin nomor Virtual Account, atau unggah bukti transfer"
      headerActions={statusPill()}
    >
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-start">
        {/* Active Invoice Detail (7 cols) */}
        <article className="lg:col-span-7 bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-sm gap-2">
            <div>
              <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {activeInvoice?.noInvoice || 'INV-2025-0601'}
              </p>
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                {activeInvoice?.jenisTagihan || 'Tagihan SPP Bulan Juni 2025'}
              </h2>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full font-label text-label-sm shrink-0 ${invoiceBadgeClass(
                activeInvoice?.status || 'Belum Dibayar'
              )}`}
            >
              {activeInvoice?.status || 'Belum Dibayar'}
            </span>
          </header>

          <dl className="divide-y divide-light-outline-variant">
            <div className="py-2 flex justify-between gap-2">
              <dt className="text-body-sm text-light-on-surface-variant">Nama Santri</dt>
              <dd className="font-label text-label-md">Ahmad Fauzan (XI IPA 1)</dd>
            </div>
            <div className="py-2 flex justify-between gap-2">
              <dt className="text-body-sm text-light-on-surface-variant">
                SPP Pendidikan &amp; Asrama
              </dt>
              <dd className="font-label text-label-md tabular-nums">Rp 1.350.000</dd>
            </div>
            <div className="py-2 flex justify-between gap-2">
              <dt className="text-body-sm text-light-on-surface-variant">
                Biaya Tahfidz &amp; Kitab
              </dt>
              <dd className="font-label text-label-md tabular-nums">Rp 150.000</dd>
            </div>
            <div className="py-3 flex justify-between gap-2">
              <dt className="font-headline text-headline-sm">Total Tagihan</dt>
              <dd className="font-headline text-headline-md text-light-primary-container tabular-nums">
                Rp {(activeInvoice?.nominal ?? 1500000).toLocaleString('id-ID')}
              </dd>
            </div>
          </dl>

          <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
            <div>
              <p className="font-label text-label-md text-light-on-surface">
                Bank Syariah Indonesia (Virtual Account)
              </p>
              <p className="font-mono text-title-md text-light-primary-container tabular-nums">
                {vaNumber}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyVa}
              className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface font-label text-label-sm hover:bg-light-surface-container-low"
            >
              Salin Nomor
            </button>
          </div>
        </article>

        {/* Upload Payment Confirmation (5 cols) */}
        <article className="lg:col-span-5 bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <header>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Konfirmasi Pembayaran Manual
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Jika membayar via transfer antarbank, unggah bukti transfer di bawah ini
            </p>
          </header>

          {activeInvoice?.status === 'Verifikasi' && (
            <div className="p-3 rounded-md bg-info-container text-on-info-container font-body text-body-sm flex items-start gap-2">
              <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5">info</span>
              <div>
                <p className="font-label text-label-md">Konfirmasi Telah Terkirim</p>
                <p>
                  Bukti transfer Anda sedang diverifikasi oleh Bendahara Pesantren (tanggal transfer:{' '}
                  {activeInvoice.tanggalTransfer || tanggalTransfer}).
                </p>
              </div>
            </div>
          )}

          {activeInvoice?.status === 'Lunas' && (
            <div className="p-3 rounded-md bg-success-container text-on-success-container font-body text-body-sm flex items-start gap-2">
              <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5">
                check_circle
              </span>
              <div>
                <p className="font-label text-label-md">Pembayaran Lunas</p>
                <p>Tagihan SPP bulan Juni 2025 telah disahkan oleh Bendahara.</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmitConfirm} className="flex flex-col gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Tanggal Transfer</span>
              <input
                type="date"
                value={tanggalTransfer}
                onChange={(e) => setTanggalTransfer(e.target.value)}
                required
                className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md tabular-nums"
              />
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.pdf"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setFileName(file.name);
                  showToast(`File "${file.name}" dipilih.`, 'info');
                }
              }}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-light-outline-variant rounded-md p-gutter-md bg-light-surface-container-low text-center hover:border-light-primary-container transition-colors"
            >
              <span className="material-symbols-outlined text-[24px] text-light-primary-container">
                upload_file
              </span>
              <p className="font-label text-label-sm text-light-on-surface mt-1">
                {fileName ? `Terpilih: ${fileName}` : 'Pilih Foto / Struk Transfer'}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Format JPG, PNG, atau PDF (Maks. 5 MB)
              </p>
            </button>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Catatan (Opsional)</span>
              <input
                type="text"
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                placeholder="Misal: Transfer via BSI Mobile a.n. Hendra Wijaya"
                className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
              />
            </label>

            <button
              type="submit"
              disabled={activeInvoice?.status === 'Lunas'}
              className="mt-2 w-full py-2.5 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-lg hover:bg-light-primary disabled:opacity-50"
            >
              Kirim Konfirmasi Pembayaran
            </button>
          </form>
        </article>
      </section>

      {/* Payment History Table */}
      <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
        <header>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Riwayat Tagihan &amp; Pembayaran SPP
          </h2>
        </header>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                  No. Invoice
                </th>
                <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                  Periode / Keterangan
                </th>
                <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant text-right">
                  Nominal
                </th>
                <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                  Tanggal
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
                  <td className="py-3 px-3 font-body text-body-sm tabular-nums">{tr.tanggal}</td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${invoiceBadgeClass(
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
    </AppShell>
  );
};
