import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell, SidebarNavItem } from '../components/AppShell';
import { EmptyState, ErrorBanner, LoadingState } from '../components/ui/DataFeedback';
import { useAuth } from '../context/AuthContext';
import { useSiap } from '../context/SiapContext';
import { extractErrorMessage, formatRupiah } from '../lib/constants';
import {
  konfirmasiPembayaranWali,
  listMySantri,
  listTransaksi,
  uploadBuktiPembayaran,
} from '../services/pesantrenService';
import { SantriRecord, TransaksiSppRecord } from '../types';
import { downloadKwitansiHtml } from '../utils/exportLocal';

export const PembayaranWaliScreen: React.FC = () => {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { showToast, settings } = useSiap();

  const [santri, setSantri] = useState<SantriRecord | null>(null);
  const [transaksi, setTransaksi] = useState<TransaksiSppRecord[]>([]);
  const [selectedTrxId, setSelectedTrxId] = useState('');
  const [tanggalTransfer, setTanggalTransfer] = useState(new Date().toISOString().slice(0, 10));
  const [file, setFile] = useState<File | null>(null);
  const [catatan, setCatatan] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await listMySantri();
      const child = list.find((s) => s.waliProfileId === profile?.id) || list[0] || null;
      setSantri(child);
      if (child) {
        const res = await listTransaksi({ santriId: child.id, limit: 30 });
        setTransaksi(res.data);
        const payable = res.data.find(
          (t) => t.status === 'Belum Dibayar' || t.status === 'Tunggakan'
        );
        if (payable) setSelectedTrxId(payable.id);
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [profile?.id]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const navItems: SidebarNavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: 'home', onClick: () => navigate('/wali') },
    { id: 'progress-hafalan', label: 'Progress Hafalan', icon: 'menu_book', onClick: () => navigate('/wali/progress-hafalan') },
    { id: 'pembayaran-spp', label: 'Pembayaran SPP', icon: 'payments', active: true, onClick: () => navigate('/wali/pembayaran') },
    { id: 'pengumuman', label: 'Pengumuman', icon: 'campaign', onClick: () => navigate('/wali/pengumuman') },
  ];

  const vaNumber = santri ? `${settings?.vaPrefix || '9001'} ${santri.nis}` : '-';
  const activeInvoice = transaksi.find((t) => t.id === selectedTrxId) || null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeInvoice || !user) return;
    setSubmitting(true);
    try {
      let buktiUrl: string | null = null;
      if (file) {
        buktiUrl = await uploadBuktiPembayaran(user.id, file);
      }
      await konfirmasiPembayaranWali({
        transaksiId: activeInvoice.id,
        tanggalTransfer,
        buktiUrl,
        catatan: catatan.trim() || (file ? `Bukti: ${file.name}` : 'Konfirmasi transfer wali'),
      });
      showToast('Konfirmasi pembayaran berhasil dikirim. Menunggu verifikasi bendahara.');
      setFile(null);
      setCatatan('');
      await loadData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'warning');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell
      profileName={profile?.fullName || 'Wali Santri'}
      profileSubtitle={santri ? `Wali dari ${santri.nama}` : 'Pembayaran SPP'}
      profileIcon="payments"
      navItems={navItems}
      navLabel="Menu Wali Santri"
      bottomBoxTitle="Virtual Account"
      bottomBoxValue={vaNumber}
      headerTitle="Pembayaran & Riwayat SPP"
      headerSubtitle="Unggah bukti transfer pembayaran ke Supabase Storage dan pantau status verifikasi"
    >
      {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

      {loading ? (
        <LoadingState />
      ) : !santri ? (
        <EmptyState title="Belum ada santri tertaut ke akun wali ini" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-3"
          >
            <h2 className="font-headline text-headline-sm">Konfirmasi Pembayaran</h2>
            <div className="rounded bg-light-primary-soft/50 border border-light-primary-container/20 p-3 text-body-sm">
              <p className="text-light-on-surface-variant">Virtual Account Pembayaran</p>
              <div className="flex items-center justify-between gap-2 mt-1">
                <strong className="font-mono text-headline-sm text-light-primary-container">
                  {vaNumber}
                </strong>
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard.writeText(vaNumber.replace(/\s+/g, ''));
                    showToast('Nomor VA disalin.');
                  }}
                  className="px-2.5 py-1 rounded bg-light-surface border border-light-outline-variant font-label text-label-sm"
                >
                  Salin
                </button>
              </div>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Pilih Tagihan *</span>
              <select
                required
                value={selectedTrxId}
                onChange={(e) => setSelectedTrxId(e.target.value)}
                className="rounded border border-light-outline-variant px-3 py-2 text-body-sm"
              >
                <option value="">-- Pilih tagihan --</option>
                {transaksi
                  .filter((t) => t.status !== 'Lunas')
                  .map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.noInvoice} — {t.jenisTagihan} ({formatRupiah(t.nominal)})
                    </option>
                  ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Tanggal Transfer *</span>
              <input
                type="date"
                required
                value={tanggalTransfer}
                onChange={(e) => setTanggalTransfer(e.target.value)}
                className="rounded border border-light-outline-variant px-3 py-2 text-body-sm"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Unggah Bukti Transfer (JPG/PNG/PDF, maks. 5MB)</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="rounded border border-light-outline-variant px-3 py-2 text-body-sm"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Catatan (Opsional)</span>
              <textarea
                rows={2}
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                placeholder="Nama pengirim / bank asal..."
                className="rounded border border-light-outline-variant px-3 py-2 text-body-sm"
              />
            </label>

            <button
              type="submit"
              disabled={submitting || !activeInvoice}
              className="py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md disabled:opacity-50"
            >
              {submitting ? 'Mengirim Bukti...' : 'Kirim Konfirmasi Pembayaran'}
            </button>
          </form>

          <article className="lg:col-span-7 bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-3">
            <h2 className="font-headline text-headline-sm">Riwayat Tagihan {santri.nama}</h2>
            {transaksi.length === 0 ? (
              <EmptyState title="Belum ada riwayat tagihan" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-body-sm">
                  <thead>
                    <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-label-sm">
                      <th className="py-2 pr-3">Invoice</th>
                      <th className="py-2 pr-3">Keterangan</th>
                      <th className="py-2 pr-3">Nominal</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2 text-right">Kwitansi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant">
                    {transaksi.map((tr) => (
                      <tr key={tr.id}>
                        <td className="py-2.5 pr-3 font-mono whitespace-nowrap">{tr.noInvoice}</td>
                        <td className="py-2.5 pr-3">
                          <div>{tr.jenisTagihan}</div>
                          <div className="text-[12px] text-light-on-surface-variant">{tr.tanggal}</div>
                        </td>
                        <td className="py-2.5 pr-3 tabular-nums whitespace-nowrap">{formatRupiah(tr.nominal)}</td>
                        <td className="py-2.5 pr-3">
                          <span
                            className={`px-2 py-0.5 rounded-full font-label text-label-sm ${
                              tr.status === 'Lunas'
                                ? 'bg-success-container text-on-success-container'
                                : tr.status === 'Verifikasi'
                                  ? 'bg-info-container text-on-info-container'
                                  : 'bg-warning-container text-on-warning-container'
                            }`}
                          >
                            {tr.status}
                          </span>
                        </td>
                        <td className="py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              downloadKwitansiHtml({
                                noInvoice: tr.noInvoice,
                                santriNama: tr.santriNama,
                                kelas: tr.kelas,
                                jenisTagihan: tr.jenisTagihan,
                                nominal: tr.nominal,
                                tanggal: tr.tanggal,
                                status: tr.status,
                              })
                            }
                            className="px-2 py-1 rounded border border-light-outline-variant font-label text-label-sm"
                          >
                            Unduh
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </article>
        </div>
      )}
    </AppShell>
  );
};
