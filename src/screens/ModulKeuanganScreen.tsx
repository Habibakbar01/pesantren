import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AppShell, SidebarNavItem } from '../components/AppShell';
import {
  EmptyState,
  ErrorBanner,
  LoadingState,
  PaginationBar,
} from '../components/ui/DataFeedback';
import { useSiap } from '../context/SiapContext';
import { extractErrorMessage, formatRupiah } from '../lib/constants';
import { transaksiSchema } from '../schemas/domain';
import {
  createTransaksi,
  getBuktiSignedUrl,
  listSantri,
  listTransaksi,
  verifyTransaksiApi,
} from '../services/pesantrenService';
import { PaginationMeta, SantriRecord, TransaksiSppRecord } from '../types';
import { downloadCsvFile, downloadKwitansiHtml } from '../utils/exportLocal';

const DEFAULT_META: PaginationMeta = { page: 1, limit: 15, total: 0, totalPages: 1 };

export const ModulKeuanganScreen: React.FC = () => {
  const navigate = useNavigate();
  const { tab } = useParams<{ tab?: string }>();
  const { showToast } = useSiap();

  const activeTab =
    tab === 'konfirmasi' || tab === 'invoice' || tab === 'laporan' || tab === 'reminder'
      ? tab
      : 'tagihan';

  const [rows, setRows] = useState<TransaksiSppRecord[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(DEFAULT_META);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [santriList, setSantriList] = useState<SantriRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showNewModal, setShowNewModal] = useState(false);
  const [santriId, setSantriId] = useState('');
  const [jenisTagihan, setJenisTagihan] = useState('SPP Bulanan (Juni 2025)');
  const [periode, setPeriode] = useState('Juni 2025');
  const [nominal, setNominal] = useState(1500000);
  const [jatuhTempo, setJatuhTempo] = useState('2025-06-10');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void listSantri({ limit: 100 }).then((r) => {
      setSantriList(r.data);
      if (r.data[0]) setSantriId(r.data[0].id);
    });
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const statusFilter =
        activeTab === 'konfirmasi'
          ? 'Verifikasi'
          : activeTab === 'reminder'
            ? 'UNPAID_GROUP'
            : 'Semua';
      const res = await listTransaksi({ page, limit: 15, status: statusFilter, search });
      setRows(res.data);
      setMeta(res.pagination);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [activeTab, page, search]);

  useEffect(() => {
    setPage(1);
  }, [activeTab]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const navItems: SidebarNavItem[] = [
    { id: 'tagihan', label: 'Tagihan SPP & Infaq', icon: 'receipt_long', active: activeTab === 'tagihan', onClick: () => navigate('/keuangan') },
    { id: 'konfirmasi', label: 'Konfirmasi Pembayaran', icon: 'verified', active: activeTab === 'konfirmasi', onClick: () => navigate('/keuangan/konfirmasi') },
    { id: 'invoice', label: 'Invoice & Kwitansi', icon: 'description', active: activeTab === 'invoice', onClick: () => navigate('/keuangan/invoice') },
    { id: 'laporan', label: 'Laporan Keuangan', icon: 'bar_chart', active: activeTab === 'laporan', onClick: () => navigate('/keuangan/laporan') },
    { id: 'reminder', label: 'Reminder Tunggakan', icon: 'notifications_active', active: activeTab === 'reminder', onClick: () => navigate('/keuangan/reminder') },
  ];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = transaksiSchema.safeParse({
      santriId,
      jenisTagihan,
      periode,
      nominal,
      jatuhTempo,
    });
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || 'Periksa form tagihan.', 'warning');
      return;
    }
    setSaving(true);
    try {
      await createTransaksi(parsed.data);
      showToast('Tagihan SPP berhasil dibuat.');
      setShowNewModal(false);
      await loadData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'warning');
    } finally {
      setSaving(false);
    }
  };

  const handleVerify = async (trx: TransaksiSppRecord, action: 'approve' | 'reject') => {
    const label = action === 'approve' ? 'menyetujui (Lunas)' : 'menolak bukti';
    if (!window.confirm(`Yakin ingin ${label} tagihan ${trx.noInvoice}?`)) return;
    try {
      await verifyTransaksiApi(trx.id, action);
      showToast(
        action === 'approve'
          ? `${trx.noInvoice} berhasil diverifikasi Lunas.`
          : `${trx.noInvoice} dikembalikan ke status Belum Dibayar.`,
        'info'
      );
      await loadData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'warning');
    }
  };

  const handleViewBukti = async (path: string) => {
    const url = await getBuktiSignedUrl(path);
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      showToast('Gagal membuka bukti transfer.', 'warning');
    }
  };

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

  const totalLunas = rows
    .filter((r) => r.status === 'Lunas')
    .reduce((a, b) => a + b.nominal, 0);
  const totalTunggakan = rows
    .filter((r) => r.status === 'Tunggakan' || r.status === 'Belum Dibayar')
    .reduce((a, b) => a + b.nominal, 0);

  return (
    <AppShell
      profileName="Bendahara"
      profileSubtitle="Keuangan Pesantren"
      profileIcon="account_balance_wallet"
      navItems={navItems}
      navLabel="Menu Keuangan"
      bottomBoxTitle="Sumber Data"
      bottomBoxValue="PostgreSQL Live"
      showBackToAdmin
      headerTitle="Modul Keuangan"
      headerSubtitle="Tagihan SPP, verifikasi bukti transfer, invoice, dan monitoring tunggakan"
      headerActions={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              downloadCsvFile(
                'Rekap_Keuangan_SPP',
                ['No Invoice', 'Santri', 'Kelas', 'Jenis Tagihan', 'Nominal', 'Tanggal', 'Status'],
                rows.map((r) => [r.noInvoice, r.santriNama, r.kelas, r.jenisTagihan, r.nominal, r.tanggal, r.status])
              )
            }
            className="px-3 py-2 rounded border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container-low"
          >
            Ekspor CSV
          </button>
          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary"
          >
            + Buat Tagihan
          </button>
        </div>
      }
    >
      {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
          <span className="font-label text-label-sm text-light-on-surface-variant">Total Tagihan (Filter)</span>
          <p className="font-headline text-headline-lg tabular-nums mt-1">{meta.total}</p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
          <span className="font-label text-label-sm text-light-on-surface-variant">Lunas (Halaman Ini)</span>
          <p className="font-headline text-headline-lg text-success tabular-nums mt-1">{formatRupiah(totalLunas)}</p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
          <span className="font-label text-label-sm text-light-on-surface-variant">Belum Lunas (Halaman Ini)</span>
          <p className="font-headline text-headline-lg text-danger tabular-nums mt-1">{formatRupiah(totalTunggakan)}</p>
        </article>
      </section>

      <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-headline text-headline-sm">
            {activeTab === 'konfirmasi'
              ? 'Antrean Verifikasi Pembayaran'
              : activeTab === 'reminder'
                ? 'Daftar Tunggakan & Belum Dibayar'
                : 'Daftar Transaksi SPP & Infaq'}
          </h2>
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Cari no invoice / jenis..."
            className="px-3 py-1.5 rounded border border-light-outline-variant text-body-sm"
          />
        </div>

        {loading ? (
          <LoadingState />
        ) : rows.length === 0 ? (
          <EmptyState title="Tidak ada transaksi pada filter ini" />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-body-sm">
                <thead>
                  <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-label-sm">
                    <th className="py-2 pr-4">Invoice</th>
                    <th className="py-2 pr-4">Santri</th>
                    <th className="py-2 pr-4">Keterangan</th>
                    <th className="py-2 pr-4">Nominal</th>
                    <th className="py-2 pr-4">Tanggal</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {rows.map((tr) => (
                    <tr key={tr.id}>
                      <td className="py-2.5 pr-4 font-mono tabular-nums whitespace-nowrap">{tr.noInvoice}</td>
                      <td className="py-2.5 pr-4">
                        <div className="font-title">{tr.santriNama}</div>
                        <div className="text-[12px] text-light-on-surface-variant">{tr.kelas}</div>
                      </td>
                      <td className="py-2.5 pr-4">
                        <div>{tr.jenisTagihan}</div>
                        {tr.catatan && (
                          <div className="text-[12px] text-light-on-surface-variant">{tr.catatan}</div>
                        )}
                      </td>
                      <td className="py-2.5 pr-4 font-semibold tabular-nums whitespace-nowrap">
                        {formatRupiah(tr.nominal)}
                      </td>
                      <td className="py-2.5 pr-4 whitespace-nowrap">{tr.tanggal}</td>
                      <td className="py-2.5 pr-4">
                        <span className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${badgeForStatus(tr.status)}`}>
                          {tr.status}
                        </span>
                      </td>
                      <td className="py-2.5 text-right whitespace-nowrap">
                        <div className="flex justify-end gap-1">
                          {tr.buktiUrl && (
                            <button
                              type="button"
                              onClick={() => void handleViewBukti(tr.buktiUrl!)}
                              className="px-2 py-1 rounded border border-light-outline-variant font-label text-label-sm"
                            >
                              Bukti
                            </button>
                          )}
                          {tr.status === 'Verifikasi' && (
                            <>
                              <button
                                type="button"
                                onClick={() => void handleVerify(tr, 'approve')}
                                className="px-2 py-1 rounded bg-light-primary-container text-white font-label text-label-sm"
                              >
                                Setujui
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleVerify(tr, 'reject')}
                                className="px-2 py-1 rounded border border-danger/30 text-danger font-label text-label-sm"
                              >
                                Tolak
                              </button>
                            </>
                          )}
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
                            Kwitansi
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <PaginationBar pagination={meta} onPageChange={setPage} />
          </>
        )}
      </article>

      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-light-surface border border-light-outline-variant rounded-md max-w-md w-full p-gutter-lg shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
              <h3 className="font-headline text-headline-sm">Buat Tagihan Baru</h3>
              <button type="button" onClick={() => setShowNewModal(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 flex flex-col gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Santri *</span>
                <select value={santriId} onChange={(e) => setSantriId(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm">
                  {santriList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nama} — {s.kelas}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Jenis Tagihan *</span>
                <input required value={jenisTagihan} onChange={(e) => setJenisTagihan(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm">Nominal (Rp) *</span>
                  <input type="number" min={1000} required value={nominal} onChange={(e) => setNominal(Number(e.target.value))} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm">Periode</span>
                  <input value={periode} onChange={(e) => setPeriode(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Jatuh Tempo</span>
                <input type="date" value={jatuhTempo} onChange={(e) => setJatuhTempo(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowNewModal(false)} className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-md">
                  Batal
                </button>
                <button type="submit" disabled={saving} className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md disabled:opacity-50">
                  {saving ? 'Menyimpan...' : 'Buat Invoice'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
};
