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
import { extractErrorMessage } from '../lib/constants';
import {
  createPpdbAdmin,
  listPpdb,
  updatePpdbStatus,
} from '../services/pesantrenService';
import { PaginationMeta, PpdbApplicantRecord } from '../types';
import { downloadCsvFile } from '../utils/exportLocal';

const DEFAULT_META: PaginationMeta = { page: 1, limit: 15, total: 0, totalPages: 1 };

export const ModulPpdbScreen: React.FC = () => {
  const navigate = useNavigate();
  const { tab } = useParams<{ tab?: string }>();
  const { showToast } = useSiap();

  const activeTab =
    tab === 'verifikasi' || tab === 'tes-online' || tab === 'seleksi' || tab === 'daftar-ulang'
      ? tab
      : 'dashboard';

  const [rows, setRows] = useState<PpdbApplicantRecord[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(DEFAULT_META);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [nama, setNama] = useState('');
  const [jenjang, setJenjang] = useState('MA Tahfizh Reguler');
  const [namaWali, setNamaWali] = useState('');
  const [noWa, setNoWa] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const statusMap: Record<string, string> = {
        verifikasi: 'Verifikasi',
        'tes-online': 'Tes Online',
        seleksi: 'Diterima',
        'daftar-ulang': 'Daftar Ulang',
      };
      const res = await listPpdb({
        page,
        limit: 15,
        search,
        status: statusMap[activeTab] || 'Semua',
      });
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
    { id: 'dashboard', label: 'Semua Pendaftar', icon: 'dashboard', active: activeTab === 'dashboard', onClick: () => navigate('/ppdb') },
    { id: 'verifikasi', label: 'Verifikasi Berkas', icon: 'fact_check', active: activeTab === 'verifikasi', onClick: () => navigate('/ppdb/verifikasi') },
    { id: 'tes-online', label: 'Tes Online', icon: 'quiz', active: activeTab === 'tes-online', onClick: () => navigate('/ppdb/tes-online') },
    { id: 'seleksi', label: 'Diterima', icon: 'military_tech', active: activeTab === 'seleksi', onClick: () => navigate('/ppdb/seleksi') },
    { id: 'daftar-ulang', label: 'Daftar Ulang', icon: 'how_to_reg', active: activeTab === 'daftar-ulang', onClick: () => navigate('/ppdb/daftar-ulang') },
  ];

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim()) return;
    try {
      await createPpdbAdmin({
        nama: nama.trim(),
        jenjang,
        namaWali: namaWali.trim() || 'Wali Calon Santri',
        noWa: noWa.trim() || '0812-0000-0000',
      });
      showToast('Pendaftar baru berhasil ditambahkan.');
      setNama('');
      setNamaWali('');
      setNoWa('');
      setShowAddModal(false);
      await loadData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'warning');
    }
  };

  const nextStatus = (status: PpdbApplicantRecord['status']): PpdbApplicantRecord['status'] => {
    if (status === 'Verifikasi') return 'Tes Online';
    if (status === 'Tes Online') return 'Diterima';
    return 'Daftar Ulang';
  };

  const statusBadge = (status: PpdbApplicantRecord['status']) => {
    if (status === 'Diterima' || status === 'Daftar Ulang') {
      return 'bg-success-container text-on-success-container';
    }
    if (status === 'Tes Online') return 'bg-info-container text-on-info-container';
    if (status === 'Ditolak') return 'bg-danger-container text-on-danger-container';
    return 'bg-warning-container text-on-warning-container';
  };

  return (
    <AppShell
      profileName="Panitia PPDB"
      profileSubtitle="Penerimaan Santri Baru"
      profileIcon="how_to_reg"
      navItems={navItems}
      navLabel="Menu PPDB"
      bottomBoxTitle="Total Pendaftar"
      bottomBoxValue={`${meta.total} Calon Santri`}
      showBackToAdmin
      headerTitle="Modul PPDB Online"
      headerSubtitle="Kelola pendaftaran masuk, verifikasi berkas, tes seleksi, dan daftar ulang"
      headerActions={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/ppdb-online')}
            className="px-3 py-2 rounded border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container-low"
          >
            Buka Form Publik
          </button>
          <button
            type="button"
            onClick={() =>
              downloadCsvFile(
                'Rekap_PPDB_Misbahunnur',
                ['No Pendaftaran', 'Nama', 'Jenjang', 'Wali', 'WA', 'Berkas', 'Interview', 'Status'],
                rows.map((p) => [p.noPendaftaran, p.nama, p.jenjang, p.namaWali, p.noWa, p.berkas, p.jadwalInterview, p.status])
              )
            }
            className="px-3 py-2 rounded border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container-low"
          >
            Ekspor CSV
          </button>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary"
          >
            + Tambah Manual
          </button>
        </div>
      }
    >
      {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

      <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-headline text-headline-sm">Daftar Calon Santri ({meta.total})</h2>
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Cari nama / no pendaftaran..."
            className="px-3 py-1.5 rounded border border-light-outline-variant text-body-sm"
          />
        </div>

        {loading ? (
          <LoadingState />
        ) : rows.length === 0 ? (
          <EmptyState title="Belum ada pendaftar pada tahap ini" />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-body-sm">
                <thead>
                  <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-label-sm">
                    <th className="py-2 pr-4">No. Pendaftaran</th>
                    <th className="py-2 pr-4">Calon Santri</th>
                    <th className="py-2 pr-4">Jenjang</th>
                    <th className="py-2 pr-4">Wali / WA</th>
                    <th className="py-2 pr-4">Berkas</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {rows.map((p) => (
                    <tr key={p.id}>
                      <td className="py-2.5 pr-4 font-mono whitespace-nowrap">{p.noPendaftaran}</td>
                      <td className="py-2.5 pr-4 font-title">{p.nama}</td>
                      <td className="py-2.5 pr-4">{p.jenjang}</td>
                      <td className="py-2.5 pr-4">
                        <div>{p.namaWali}</div>
                        <div className="text-[12px] text-light-on-surface-variant">{p.noWa}</div>
                      </td>
                      <td className="py-2.5 pr-4">{p.berkas}</td>
                      <td className="py-2.5 pr-4">
                        <span className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${statusBadge(p.status)}`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="py-2.5 text-right whitespace-nowrap">
                        {p.status !== 'Daftar Ulang' && p.status !== 'Ditolak' && (
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                const next = nextStatus(p.status);
                                await updatePpdbStatus(p.id, next);
                                showToast(`${p.nama} dipindahkan ke "${next}".`, 'info');
                                await loadData();
                              } catch (err) {
                                showToast(extractErrorMessage(err), 'warning');
                              }
                            }}
                            className="px-2.5 py-1 rounded bg-light-primary-container text-white font-label text-label-sm"
                          >
                            Lanjut → {nextStatus(p.status)}
                          </button>
                        )}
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

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-light-surface border border-light-outline-variant rounded-md max-w-md w-full p-gutter-lg shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
              <h3 className="font-headline text-headline-sm">Tambah Pendaftar PPDB</h3>
              <button type="button" onClick={() => setShowAddModal(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleAdd} className="mt-4 flex flex-col gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Nama Lengkap *</span>
                <input required value={nama} onChange={(e) => setNama(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Jenjang</span>
                <select value={jenjang} onChange={(e) => setJenjang(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm">
                  <option value="MA Tahfizh Reguler">MA Tahfizh Reguler</option>
                  <option value="MA IPA Tahfizh">MA IPA Tahfizh</option>
                  <option value="MTs Tahfizh Reguler">MTs Tahfizh Reguler</option>
                  <option value="MTs Tahfizh Putri">MTs Tahfizh Putri</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Nama Wali *</span>
                <input required value={namaWali} onChange={(e) => setNamaWali(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">No. WhatsApp *</span>
                <input required value={noWa} onChange={(e) => setNoWa(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-md">
                  Batal
                </button>
                <button type="submit" className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md">
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
};
