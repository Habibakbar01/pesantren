import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { getAdminNavItems } from '../components/adminNav';
import {
  EmptyState,
  ErrorBanner,
  LoadingState,
  PaginationBar,
} from '../components/ui/DataFeedback';
import { useSiap } from '../context/SiapContext';
import { extractErrorMessage, MASTER_ENTITIES } from '../lib/constants';
import { santriSchema } from '../schemas/domain';
import {
  createSantri,
  createSimpleMaster,
  deleteSantri,
  deleteSimpleMaster,
  fetchMasterCounts,
  listPegawai,
  listSantri,
  listSimpleMaster,
  updateSantri,
} from '../services/pesantrenService';
import {
  PaginationMeta,
  PegawaiRecord,
  SantriRecord,
  SimpleMasterRecord,
} from '../types';
import { downloadCsvFile } from '../utils/exportLocal';

const DEFAULT_PAGE: PaginationMeta = { page: 1, limit: 10, total: 0, totalPages: 1 };

export const MasterDataScreen: React.FC = () => {
  const navigate = useNavigate();
  const { entity } = useParams<{ entity?: string }>();
  const { showToast } = useSiap();

  const activeEntity = MASTER_ENTITIES.find((m) => m.key === entity);

  const [counts, setCounts] = useState<Record<string, number>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [santriRows, setSantriRows] = useState<SantriRecord[]>([]);
  const [santriMeta, setSantriMeta] = useState<PaginationMeta>(DEFAULT_PAGE);
  const [pegawaiRows, setPegawaiRows] = useState<PegawaiRecord[]>([]);
  const [pegawaiMeta, setPegawaiMeta] = useState<PaginationMeta>(DEFAULT_PAGE);
  const [simpleRows, setSimpleRows] = useState<SimpleMasterRecord[]>([]);

  // Santri modal
  const [showSantriModal, setShowSantriModal] = useState(false);
  const [editingSantri, setEditingSantri] = useState<SantriRecord | null>(null);
  const [formNis, setFormNis] = useState('');
  const [formNama, setFormNama] = useState('');
  const [formJk, setFormJk] = useState<'L' | 'P'>('L');
  const [formKelas, setFormKelas] = useState('XI IPA 1');
  const [formProgram, setFormProgram] = useState('Tahfidz Reguler');
  const [formKamar, setFormKamar] = useState('Al-Farabi 01');
  const [formWali, setFormWali] = useState('');
  const [formNoWa, setFormNoWa] = useState('');
  const [formTargetJuz, setFormTargetJuz] = useState(30);
  const [saving, setSaving] = useState(false);

  // Simple master modal
  const [showSimpleModal, setShowSimpleModal] = useState(false);
  const [simpleKode, setSimpleKode] = useState('');
  const [simpleNama, setSimpleNama] = useState('');
  const [simpleExtra, setSimpleExtra] = useState('');

  const loadCounts = useCallback(async () => {
    try {
      setCounts(await fetchMasterCounts());
    } catch {
      // ignore count error
    }
  }, []);

  const loadEntityData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (!activeEntity) {
        await loadCounts();
        return;
      }
      if (activeEntity.key === 'santri' || activeEntity.key === 'wali') {
        const res = await listSantri({ page, limit: 10, search: searchQuery });
        setSantriRows(res.data);
        setSantriMeta(res.pagination);
      } else if (activeEntity.key === 'guru' || activeEntity.key === 'pegawai') {
        const res = await listPegawai({ page, limit: 10, search: searchQuery });
        setPegawaiRows(res.data);
        setPegawaiMeta(res.pagination);
      } else {
        const rows = await listSimpleMaster(activeEntity.key);
        const filtered = searchQuery.trim()
          ? rows.filter(
              (r) =>
                r.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (r.subtitle || '').toLowerCase().includes(searchQuery.toLowerCase())
            )
          : rows;
        setSimpleRows(filtered);
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [activeEntity, page, searchQuery, loadCounts]);

  useEffect(() => {
    setPage(1);
    setSearchQuery('');
  }, [entity]);

  useEffect(() => {
    void loadEntityData();
  }, [loadEntityData]);

  const openAddSantri = () => {
    setEditingSantri(null);
    setFormNis('');
    setFormNama('');
    setFormJk('L');
    setFormKelas('XI IPA 1');
    setFormProgram('Tahfidz Reguler');
    setFormKamar('Al-Farabi 01');
    setFormWali('');
    setFormNoWa('');
    setFormTargetJuz(30);
    setShowSantriModal(true);
  };

  const openEditSantri = (s: SantriRecord) => {
    setEditingSantri(s);
    setFormNis(s.nis);
    setFormNama(s.nama);
    setFormJk(s.jenisKelamin);
    setFormKelas(s.kelas);
    setFormProgram(s.program);
    setFormKamar(s.kamar);
    setFormWali(s.wali);
    setFormNoWa(s.noWaWali || '');
    setFormTargetJuz(s.targetJuz);
    setShowSantriModal(true);
  };

  const handleSaveSantri = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = santriSchema.safeParse({
      nis: formNis,
      nama: formNama,
      jenisKelamin: formJk,
      kelas: formKelas,
      program: formProgram,
      kamar: formKamar,
      wali: formWali,
      noWaWali: formNoWa,
      targetJuz: formTargetJuz,
    });
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || 'Periksa form santri.', 'warning');
      return;
    }

    setSaving(true);
    try {
      if (editingSantri) {
        await updateSantri(editingSantri.id, parsed.data);
        showToast(`Data santri ${parsed.data.nama} diperbarui.`);
      } else {
        await createSantri(parsed.data);
        showToast(`Santri ${parsed.data.nama} berhasil ditambahkan.`);
      }
      setShowSantriModal(false);
      await loadEntityData();
      void loadCounts();
    } catch (err) {
      showToast(extractErrorMessage(err), 'warning');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSantri = async (s: SantriRecord) => {
    if (!window.confirm(`Hapus data santri "${s.nama}"? Semua relasi hafalan/tagihan ikut terhapus.`)) {
      return;
    }
    try {
      await deleteSantri(s.id);
      showToast(`Data santri ${s.nama} dihapus.`, 'info');
      await loadEntityData();
      void loadCounts();
    } catch (err) {
      showToast(extractErrorMessage(err), 'warning');
    }
  };

  const handleSaveSimple = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEntity || !simpleNama.trim()) return;
    setSaving(true);
    try {
      let payload: Record<string, unknown> = {};
      if (activeEntity.key === 'kelas') {
        payload = { kode: simpleKode || simpleNama.toUpperCase().replace(/\s+/g, '-'), nama: simpleNama, tingkat: simpleExtra || 'X' };
      } else if (activeEntity.key === 'halaqah') {
        payload = { nama: simpleNama, program: simpleExtra || 'Tahfidz Reguler', lokasi: 'Masjid Utama', target_juz: 30 };
      } else if (activeEntity.key === 'jurusan') {
        payload = { kode: simpleKode || simpleNama.slice(0, 6).toUpperCase(), nama: simpleNama, jenjang: simpleExtra || 'MA' };
      } else if (activeEntity.key === 'mapel') {
        payload = { kode: simpleKode || simpleNama.slice(0, 6).toUpperCase(), nama: simpleNama, kelompok: simpleExtra || 'Kepesantrenan', kkm: 75 };
      } else if (activeEntity.key === 'kitab') {
        payload = { judul: simpleNama, bidang: simpleExtra || 'Fiqih', penulis: simpleKode || null, tingkat: 'Wustha' };
      } else if (activeEntity.key === 'ruang') {
        payload = { kode: simpleKode || simpleNama.slice(0, 6).toUpperCase(), nama: simpleNama, gedung: simpleExtra || 'Gedung Utama', kapasitas: 30 };
      } else if (activeEntity.key === 'kamar') {
        payload = { nama: simpleNama, gedung: simpleExtra || 'Asrama Putra', kapasitas: 8 };
      } else if (activeEntity.key === 'jabatan') {
        payload = { kode: simpleKode || simpleNama.slice(0, 6).toUpperCase(), nama: simpleNama, unit: simpleExtra || 'Administrasi' };
      }
      await createSimpleMaster(activeEntity.key, payload);
      showToast(`${activeEntity.title} berhasil ditambahkan.`);
      setShowSimpleModal(false);
      setSimpleKode('');
      setSimpleNama('');
      setSimpleExtra('');
      await loadEntityData();
      void loadCounts();
    } catch (err) {
      showToast(extractErrorMessage(err), 'warning');
    } finally {
      setSaving(false);
    }
  };

  const canCreateSimple =
    activeEntity &&
    ['kelas', 'halaqah', 'jurusan', 'mapel', 'kitab', 'ruang', 'kamar', 'jabatan'].includes(
      activeEntity.key
    );

  return (
    <AppShell
      profileName="Administrator"
      profileSubtitle="Super Admin"
      profileIcon="person"
      showActiveDot
      navItems={getAdminNavItems('/admin/master-data', navigate)}
      navLabel="Menu Utama"
      bottomBoxTitle="Tahun Ajaran"
      bottomBoxValue="2024/2025 Genap"
      bottomBoxExpandable
      showBackToAdmin
      headerTitle="Master Data"
      headerSubtitle="Kelola seluruh data induk fondasi sistem informasi pesantren"
      showDateAndNotif
    >
      {error && <ErrorBanner message={error} onRetry={() => void loadEntityData()} />}

      {!activeEntity ? (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          {MASTER_ENTITIES.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => navigate(`/admin/master-data/${item.key}`)}
              className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex items-center justify-between gap-3 text-left hover:border-light-primary-container hover:bg-light-surface-container-low transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-10 h-10 rounded-full bg-light-primary-soft text-light-on-primary-soft flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                </span>
                <div className="min-w-0">
                  <p className="font-title text-title-md text-light-on-surface truncate">
                    {item.title}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    {counts[item.key] ?? 0} data tercatat
                  </p>
                </div>
              </div>
              <span className="material-symbols-outlined text-[18px] text-light-outline">
                chevron_right
              </span>
            </button>
          ))}
        </section>
      ) : (
        <section className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
          <header className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-sm border-b border-light-outline-variant">
            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => navigate('/admin/master-data')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-light-surface-container-low"
              >
                <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                <span>Semua Entitas</span>
              </button>
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                {activeEntity.title}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setPage(1);
                  setSearchQuery(e.target.value);
                }}
                placeholder={`Cari ${activeEntity.title.toLowerCase()}...`}
                className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface text-body-sm"
              />
              {activeEntity.key === 'santri' && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      downloadCsvFile(
                        'Data_Santri_Misbahunnur',
                        ['NIS', 'Nama', 'JK', 'Kelas', 'Program', 'Kamar', 'Wali', 'Hafalan (Hal)', 'Status SPP'],
                        santriRows.map((s) => [
                          s.nis,
                          s.nama,
                          s.jenisKelamin,
                          s.kelas,
                          s.program,
                          s.kamar,
                          s.wali,
                          s.hafalanHalaman,
                          s.statusSpp,
                        ])
                      )
                    }
                    className="px-3 py-1.5 rounded border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container-low"
                  >
                    Ekspor CSV
                  </button>
                  <button
                    type="button"
                    onClick={openAddSantri}
                    className="px-3 py-1.5 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-sm hover:bg-light-primary"
                  >
                    + Tambah Santri
                  </button>
                </>
              )}
              {(activeEntity.key === 'guru' || activeEntity.key === 'pegawai') && (
                <button
                  type="button"
                  onClick={() => navigate('/sdm')}
                  className="px-3 py-1.5 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-sm"
                >
                  Kelola di Modul SDM
                </button>
              )}
              {activeEntity.key === 'rbac' && (
                <button
                  type="button"
                  onClick={() => navigate('/pengaturan')}
                  className="px-3 py-1.5 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-sm"
                >
                  Kelola User &amp; Role
                </button>
              )}
              {canCreateSimple && (
                <button
                  type="button"
                  onClick={() => setShowSimpleModal(true)}
                  className="px-3 py-1.5 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-sm hover:bg-light-primary"
                >
                  + Tambah Data
                </button>
              )}
            </div>
          </header>

          {loading ? (
            <LoadingState />
          ) : activeEntity.key === 'santri' || activeEntity.key === 'wali' ? (
            santriRows.length === 0 ? (
              <EmptyState title="Belum ada data santri" />
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-body-sm">
                    <thead>
                      <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-label-sm">
                        <th className="py-2.5 pr-4">NIS</th>
                        <th className="py-2.5 pr-4">Nama Santri</th>
                        <th className="py-2.5 pr-4">Kelas</th>
                        <th className="py-2.5 pr-4">Kamar</th>
                        <th className="py-2.5 pr-4">Wali Santri</th>
                        <th className="py-2.5 pr-4">Hafalan</th>
                        <th className="py-2.5 pr-4">SPP</th>
                        {activeEntity.key === 'santri' && <th className="py-2.5 text-right">Aksi</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant">
                      {santriRows.map((s) => (
                        <tr key={s.id} className="hover:bg-light-surface-container-low/60">
                          <td className="py-2.5 pr-4 font-mono tabular-nums">{s.nis}</td>
                          <td className="py-2.5 pr-4 font-title text-light-on-surface">{s.nama}</td>
                          <td className="py-2.5 pr-4">{s.kelas}</td>
                          <td className="py-2.5 pr-4">{s.kamar}</td>
                          <td className="py-2.5 pr-4">
                            <div>{s.wali}</div>
                            {s.noWaWali && (
                              <div className="text-light-on-surface-variant text-[12px]">{s.noWaWali}</div>
                            )}
                          </td>
                          <td className="py-2.5 pr-4 tabular-nums">
                            {s.hafalanHalaman} hal ({s.juzSelesai} juz)
                          </td>
                          <td className="py-2.5 pr-4">
                            <span
                              className={`px-2 py-0.5 rounded-full font-label text-label-sm ${
                                s.statusSpp === 'Lunas'
                                  ? 'bg-success-container text-on-success-container'
                                  : s.statusSpp === 'Tunggakan'
                                    ? 'bg-warning-container text-on-warning-container'
                                    : 'bg-danger-container text-on-danger-container'
                              }`}
                            >
                              {s.statusSpp}
                            </span>
                          </td>
                          {activeEntity.key === 'santri' && (
                            <td className="py-2.5 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => openEditSantri(s)}
                                className="px-2 py-1 rounded border border-light-outline-variant font-label text-label-sm mr-1 hover:bg-light-surface-container-low"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeleteSantri(s)}
                                className="px-2 py-1 rounded border border-danger/30 text-danger font-label text-label-sm hover:bg-danger-container/50"
                              >
                                Hapus
                              </button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <PaginationBar pagination={santriMeta} onPageChange={setPage} />
              </>
            )
          ) : activeEntity.key === 'guru' || activeEntity.key === 'pegawai' ? (
            pegawaiRows.length === 0 ? (
              <EmptyState title="Belum ada data pegawai" />
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-body-sm">
                    <thead>
                      <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-label-sm">
                        <th className="py-2.5 pr-4">NIP</th>
                        <th className="py-2.5 pr-4">Nama Lengkap</th>
                        <th className="py-2.5 pr-4">Jabatan</th>
                        <th className="py-2.5 pr-4">Unit</th>
                        <th className="py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant">
                      {pegawaiRows.map((p) => (
                        <tr key={p.id}>
                          <td className="py-2.5 pr-4 font-mono tabular-nums">{p.nip}</td>
                          <td className="py-2.5 pr-4 font-title">{p.nama}</td>
                          <td className="py-2.5 pr-4">{p.jabatan}</td>
                          <td className="py-2.5 pr-4">{p.unit}</td>
                          <td className="py-2.5">
                            <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                              {p.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <PaginationBar pagination={pegawaiMeta} onPageChange={setPage} />
              </>
            )
          ) : simpleRows.length === 0 ? (
            <EmptyState title={`Belum ada data ${activeEntity.title.toLowerCase()}`} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-body-sm">
                <thead>
                  <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-label-sm">
                    <th className="py-2.5 pr-4">Kode</th>
                    <th className="py-2.5 pr-4">Nama / Judul</th>
                    <th className="py-2.5 pr-4">Keterangan</th>
                    <th className="py-2.5 pr-4">Status / Meta</th>
                    {canCreateSimple && <th className="py-2.5 text-right">Aksi</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {simpleRows.map((r) => (
                    <tr key={r.id}>
                      <td className="py-2.5 pr-4 font-mono text-light-on-surface-variant">
                        {r.kode || '-'}
                      </td>
                      <td className="py-2.5 pr-4 font-title">{r.nama}</td>
                      <td className="py-2.5 pr-4 text-light-on-surface-variant">{r.subtitle}</td>
                      <td className="py-2.5 pr-4">
                        <span className="px-2 py-0.5 rounded-full bg-light-primary-soft text-light-on-primary-soft font-label text-label-sm">
                          {r.meta}
                        </span>
                      </td>
                      {canCreateSimple && (
                        <td className="py-2.5 text-right">
                          <button
                            type="button"
                            onClick={async () => {
                              if (!window.confirm(`Hapus "${r.nama}"?`)) return;
                              try {
                                await deleteSimpleMaster(activeEntity.key, r.id);
                                showToast(`${r.nama} dihapus.`, 'info');
                                await loadEntityData();
                                void loadCounts();
                              } catch (err) {
                                showToast(extractErrorMessage(err), 'warning');
                              }
                            }}
                            className="px-2 py-1 rounded border border-danger/30 text-danger font-label text-label-sm hover:bg-danger-container/50"
                          >
                            Hapus
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Modal Santri */}
      {showSantriModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-light-surface border border-light-outline-variant rounded-md max-w-lg w-full p-gutter-lg shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
              <h3 className="font-headline text-headline-sm">
                {editingSantri ? 'Edit Data Santri' : 'Tambah Santri Baru'}
              </h3>
              <button type="button" onClick={() => setShowSantriModal(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleSaveSantri} className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">NIS *</span>
                <input required value={formNis} onChange={(e) => setFormNis(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Jenis Kelamin</span>
                <select value={formJk} onChange={(e) => setFormJk(e.target.value as 'L' | 'P')} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm">
                  <option value="L">Laki-laki</option>
                  <option value="P">Perempuan</option>
                </select>
              </label>
              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="font-label text-label-sm">Nama Lengkap *</span>
                <input required value={formNama} onChange={(e) => setFormNama(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Kelas *</span>
                <input required value={formKelas} onChange={(e) => setFormKelas(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Program *</span>
                <select value={formProgram} onChange={(e) => setFormProgram(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm">
                  <option value="Tahfidz Reguler">Tahfidz Reguler</option>
                  <option value="Tahfidz Putri">Tahfidz Putri</option>
                  <option value="MA IPA Tahfizh">MA IPA Tahfizh</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Kamar Asrama *</span>
                <input required value={formKamar} onChange={(e) => setFormKamar(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Target Juz</span>
                <input type="number" min={1} max={30} value={formTargetJuz} onChange={(e) => setFormTargetJuz(Number(e.target.value))} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Nama Wali *</span>
                <input required value={formWali} onChange={(e) => setFormWali(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">No. WA Wali</span>
                <input value={formNoWa} onChange={(e) => setFormNoWa(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
              </label>
              <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowSantriModal(false)} className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-md">
                  Batal
                </button>
                <button type="submit" disabled={saving} className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md disabled:opacity-50">
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Simple Master */}
      {showSimpleModal && activeEntity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-light-surface border border-light-outline-variant rounded-md max-w-md w-full p-gutter-lg shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
              <h3 className="font-headline text-headline-sm">Tambah {activeEntity.title}</h3>
              <button type="button" onClick={() => setShowSimpleModal(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleSaveSimple} className="mt-4 flex flex-col gap-3">
              {!['halaqah', 'kamar'].includes(activeEntity.key) && (
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm">
                    {activeEntity.key === 'kitab' ? 'Penulis (Opsional)' : 'Kode'}
                  </span>
                  <input value={simpleKode} onChange={(e) => setSimpleKode(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
                </label>
              )}
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Nama / Judul *</span>
                <input required value={simpleNama} onChange={(e) => setSimpleNama(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">
                  {activeEntity.key === 'kelas'
                    ? 'Tingkat (X / XI / XII)'
                    : activeEntity.key === 'kamar'
                      ? 'Gedung (Asrama Putra/Putri)'
                      : activeEntity.key === 'jurusan'
                        ? 'Jenjang (MTs / MA)'
                        : 'Keterangan / Kelompok / Unit'}
                </span>
                <input value={simpleExtra} onChange={(e) => setSimpleExtra(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowSimpleModal(false)} className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-md">
                  Batal
                </button>
                <button type="submit" disabled={saving} className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md disabled:opacity-50">
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
};
