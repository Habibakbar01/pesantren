import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { getAdminNavItems } from '../components/adminNav';
import {
  EmptyState,
  ErrorBanner,
  LoadingState,
  PaginationBar,
} from '../components/ui/DataFeedback';
import { useSiap } from '../context/SiapContext';
import { extractErrorMessage, ROLE_LABELS } from '../lib/constants';
import {
  createUserSchema,
  pegawaiSchema,
  pengaturanSchema,
  pengumumanSchema,
} from '../schemas/domain';
import {
  createPegawai,
  createPengumuman,
  createUserAdmin,
  deletePegawai,
  deletePengumuman,
  getPengaturanSistem,
  listPegawai,
  listPengumuman,
  listUsersAdmin,
  savePengaturanSistem,
  updatePegawai,
  updateUserAdmin,
} from '../services/pesantrenService';
import {
  PaginationMeta,
  PegawaiRecord,
  PengumumanRecord,
  ProfileRecord,
  UserRole,
} from '../types';
import { downloadCsvFile } from '../utils/exportLocal';

const DEFAULT_META: PaginationMeta = { page: 1, limit: 15, total: 0, totalPages: 1 };

// =============================================================================
// MODUL SDM
// =============================================================================
export const ModulSdmScreen: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useSiap();
  const [rows, setRows] = useState<PegawaiRecord[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(DEFAULT_META);
  const [page, setPage] = useState(1);
  const [unitFilter, setUnitFilter] = useState('Semua');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<PegawaiRecord | null>(null);
  const [nip, setNip] = useState('');
  const [nama, setNama] = useState('');
  const [jabatan, setJabatan] = useState('');
  const [unit, setUnit] = useState('Tahfidz');
  const [noHp, setNoHp] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<PegawaiRecord['status']>('Aktif');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await listPegawai({ page, limit: 15, unit: unitFilter, search });
      setRows(res.data);
      setMeta(res.pagination);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, unitFilter, search]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const openAdd = () => {
    setEditing(null);
    setNip('');
    setNama('');
    setJabatan('');
    setUnit('Tahfidz');
    setNoHp('');
    setEmail('');
    setStatus('Aktif');
    setShowModal(true);
  };

  const openEdit = (p: PegawaiRecord) => {
    setEditing(p);
    setNip(p.nip);
    setNama(p.nama);
    setJabatan(p.jabatan);
    setUnit(p.unit);
    setNoHp(p.noHp || '');
    setEmail(p.email || '');
    setStatus(p.status);
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = pegawaiSchema.safeParse({ nip, nama, jabatan, unit, noHp, email, status });
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || 'Periksa form pegawai.', 'warning');
      return;
    }
    try {
      if (editing) {
        await updatePegawai(editing.id, parsed.data);
        showToast(`Data ${parsed.data.nama} diperbarui.`);
      } else {
        await createPegawai(parsed.data);
        showToast(`Pegawai ${parsed.data.nama} ditambahkan.`);
      }
      setShowModal(false);
      await loadData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'warning');
    }
  };

  return (
    <AppShell
      profileName="Administrator"
      profileSubtitle="Super Admin"
      profileIcon="badge"
      showActiveDot
      navItems={getAdminNavItems('/sdm', navigate)}
      navLabel="Menu Utama"
      bottomBoxTitle="Total SDM"
      bottomBoxValue={`${meta.total} Pegawai`}
      headerTitle="Modul SDM & Kepegawaian"
      headerSubtitle="Manajemen data ustadz, guru pengajar, musyrif asrama, dan staf pesantren"
      showDateAndNotif
      headerActions={
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              downloadCsvFile(
                'Rekap_SDM_Misbahunnur',
                ['NIP', 'Nama', 'Jabatan', 'Unit', 'Kehadiran', 'Status'],
                rows.map((p) => [p.nip, p.nama, p.jabatan, p.unit, p.kehadiran, p.status])
              )
            }
            className="px-3 py-2 rounded border border-light-outline-variant font-label text-label-sm"
          >
            Ekspor CSV
          </button>
          <button
            type="button"
            onClick={openAdd}
            className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md"
          >
            + Tambah SDM
          </button>
        </div>
      }
    >
      {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

      <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-headline text-headline-sm">Direktori Pegawai &amp; Tenaga Pendidik</h2>
          <div className="flex flex-wrap gap-2">
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
              placeholder="Cari nama / NIP..."
              className="px-3 py-1.5 rounded border border-light-outline-variant text-body-sm"
            />
            <select
              value={unitFilter}
              onChange={(e) => {
                setPage(1);
                setUnitFilter(e.target.value);
              }}
              className="px-3 py-1.5 rounded border border-light-outline-variant text-body-sm"
            >
              <option value="Semua">Semua Unit</option>
              <option value="Tahfidz">Tahfidz</option>
              <option value="Akademik MA">Akademik MA</option>
              <option value="Kesantrian">Kesantrian</option>
              <option value="Keuangan">Keuangan</option>
              <option value="Administrasi">Administrasi</option>
            </select>
          </div>
        </div>

        {loading ? (
          <LoadingState />
        ) : rows.length === 0 ? (
          <EmptyState title="Belum ada data SDM" />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-body-sm">
                <thead>
                  <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-label-sm">
                    <th className="py-2 pr-4">NIP</th>
                    <th className="py-2 pr-4">Nama Lengkap</th>
                    <th className="py-2 pr-4">Jabatan</th>
                    <th className="py-2 pr-4">Unit</th>
                    <th className="py-2 pr-4">Kehadiran</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {rows.map((p) => (
                    <tr key={p.id}>
                      <td className="py-2.5 pr-4 font-mono">{p.nip}</td>
                      <td className="py-2.5 pr-4 font-title">{p.nama}</td>
                      <td className="py-2.5 pr-4">{p.jabatan}</td>
                      <td className="py-2.5 pr-4">{p.unit}</td>
                      <td className="py-2.5 pr-4 tabular-nums">{p.kehadiran}</td>
                      <td className="py-2.5 pr-4">
                        <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                          {p.status}
                        </span>
                      </td>
                      <td className="py-2.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="px-2 py-1 rounded border border-light-outline-variant font-label text-label-sm mr-1"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!window.confirm(`Hapus ${p.nama}?`)) return;
                            try {
                              await deletePegawai(p.id);
                              showToast(`${p.nama} dihapus.`, 'info');
                              await loadData();
                            } catch (err) {
                              showToast(extractErrorMessage(err), 'warning');
                            }
                          }}
                          className="px-2 py-1 rounded border border-danger/30 text-danger font-label text-label-sm"
                        >
                          Hapus
                        </button>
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

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-light-surface border border-light-outline-variant rounded-md max-w-md w-full p-gutter-lg shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
              <h3 className="font-headline text-headline-sm">
                {editing ? 'Edit Pegawai' : 'Tambah Pegawai Baru'}
              </h3>
              <button type="button" onClick={() => setShowModal(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleSave} className="mt-4 flex flex-col gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">NIP *</span>
                <input required value={nip} onChange={(e) => setNip(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Nama Lengkap *</span>
                <input required value={nama} onChange={(e) => setNama(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Jabatan *</span>
                <input required value={jabatan} onChange={(e) => setJabatan(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm">Unit Kerja</span>
                  <select value={unit} onChange={(e) => setUnit(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm">
                    <option value="Tahfidz">Tahfidz</option>
                    <option value="Akademik MA">Akademik MA</option>
                    <option value="Kesantrian">Kesantrian</option>
                    <option value="Keuangan">Keuangan</option>
                    <option value="Administrasi">Administrasi</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm">Status</span>
                  <select value={status} onChange={(e) => setStatus(e.target.value as PegawaiRecord['status'])} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm">
                    <option value="Aktif">Aktif</option>
                    <option value="Cuti">Cuti</option>
                    <option value="Izin">Izin</option>
                  </select>
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">No. HP</span>
                <input value={noHp} onChange={(e) => setNoHp(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Email</span>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-md">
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

// =============================================================================
// MODUL KOMUNIKASI & PENGUMUMAN
// =============================================================================
export const ModulKomunikasiScreen: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useSiap();
  const [list, setList] = useState<PengumumanRecord[]>([]);
  const [filterKat, setFilterKat] = useState('Semua');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showModal, setShowModal] = useState(false);
  const [judul, setJudul] = useState('');
  const [isi, setIsi] = useState('');
  const [kategori, setKategori] = useState<PengumumanRecord['kategori']>('Umum');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setList(await listPengumuman(filterKat));
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filterKat]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = pengumumanSchema.safeParse({ judul, isi, kategori, isPublished: true });
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || 'Periksa form pengumuman.', 'warning');
      return;
    }
    try {
      await createPengumuman(parsed.data);
      showToast('Pengumuman baru diterbitkan.');
      setJudul('');
      setIsi('');
      setShowModal(false);
      await loadData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'warning');
    }
  };

  return (
    <AppShell
      profileName="Komunikasi"
      profileSubtitle="Papan Pengumuman"
      profileIcon="forum"
      navItems={getAdminNavItems('/komunikasi', navigate)}
      navLabel="Menu Utama"
      bottomBoxTitle="Total Pengumuman"
      bottomBoxValue={`${list.length} Aktif`}
      showBackToAdmin
      headerTitle="Modul Komunikasi & Pengumuman"
      headerSubtitle="Terbitkan pengumuman resmi ke portal santri, wali, dan guru"
      showDateAndNotif
      headerActions={
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md"
        >
          + Buat Pengumuman
        </button>
      }
    >
      {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

      <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-headline text-headline-sm">Papan Pengumuman ({list.length})</h2>
          <select
            value={filterKat}
            onChange={(e) => setFilterKat(e.target.value)}
            className="px-3 py-1.5 rounded border border-light-outline-variant text-body-sm"
          >
            <option value="Semua">Semua Kategori</option>
            <option value="Umum">Umum</option>
            <option value="Tahfidz">Tahfidz</option>
            <option value="Keuangan">Keuangan</option>
            <option value="Kesantrian">Kesantrian</option>
            <option value="Akademik">Akademik</option>
          </select>
        </div>

        {loading ? (
          <LoadingState />
        ) : list.length === 0 ? (
          <EmptyState title="Belum ada pengumuman" />
        ) : (
          <ul className="divide-y divide-light-outline-variant">
            {list.map((pg) => (
              <li key={pg.id} className="py-3 flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="font-title text-title-md">{pg.judul}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-1">{pg.isi}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-body-sm text-light-on-surface-variant">{pg.tanggal}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-light-primary-soft text-light-on-primary-soft font-label text-label-sm">
                    {pg.kategori}
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm(`Hapus pengumuman "${pg.judul}"?`)) return;
                      try {
                        await deletePengumuman(pg.id);
                        showToast('Pengumuman dihapus.', 'info');
                        await loadData();
                      } catch (err) {
                        showToast(extractErrorMessage(err), 'warning');
                      }
                    }}
                    className="text-danger font-label text-label-sm hover:underline"
                  >
                    Hapus
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </article>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-light-surface border border-light-outline-variant rounded-md max-w-md w-full p-gutter-lg shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
              <h3 className="font-headline text-headline-sm">Terbitkan Pengumuman</h3>
              <button type="button" onClick={() => setShowModal(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handlePublish} className="mt-4 flex flex-col gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Judul *</span>
                <input required value={judul} onChange={(e) => setJudul(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Kategori</span>
                <select value={kategori} onChange={(e) => setKategori(e.target.value as PengumumanRecord['kategori'])} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm">
                  <option value="Umum">Umum</option>
                  <option value="Tahfidz">Tahfidz</option>
                  <option value="Keuangan">Keuangan</option>
                  <option value="Kesantrian">Kesantrian</option>
                  <option value="Akademik">Akademik</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Isi Pengumuman *</span>
                <textarea rows={4} required value={isi} onChange={(e) => setIsi(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-md">
                  Batal
                </button>
                <button type="submit" className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md">
                  Terbitkan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
};

// =============================================================================
// PENGATURAN SISTEM & MANAJEMEN USER / RBAC
// =============================================================================
export const PengaturanSistemScreen: React.FC = () => {
  const navigate = useNavigate();
  const { showToast, refreshSettings } = useSiap();

  const [namaLembaga, setNamaLembaga] = useState("Pesantren Tahfizh Al-Qur'an Misbahunnur");
  const [motto, setMotto] = useState("Membina Generasi Qur'ani, Berilmu dan Berakhlak");
  const [tahunAjaranAktif, setTahunAjaranAktif] = useState('2024/2025 Genap');
  const [vaPrefix, setVaPrefix] = useState('9001');
  const [waNotifEnabled, setWaNotifEnabled] = useState(true);
  const [autoReminderEnabled, setAutoReminderEnabled] = useState(true);
  const [alamat, setAlamat] = useState('');
  const [telepon, setTelepon] = useState('');
  const [emailLembaga, setEmailLembaga] = useState('info@misbahunnur.sch.id');
  const [savingSettings, setSavingSettings] = useState(false);

  const [users, setUsers] = useState<ProfileRecord[]>([]);
  const [usersMeta, setUsersMeta] = useState<PaginationMeta>(DEFAULT_META);
  const [usersPage, setUsersPage] = useState(1);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState<string | null>(null);

  const [showUserModal, setShowUserModal] = useState(false);
  const [uEmail, setUEmail] = useState('');
  const [uPassword, setUPassword] = useState('');
  const [uFullName, setUFullName] = useState('');
  const [uRole, setURole] = useState<UserRole>('guru');
  const [uPhone, setUPhone] = useState('');

  const loadSettings = useCallback(async () => {
    const s = await getPengaturanSistem();
    if (s) {
      setNamaLembaga(s.namaLembaga);
      setMotto(s.motto);
      setTahunAjaranAktif(s.tahunAjaranAktif);
      setVaPrefix(s.vaPrefix);
      setWaNotifEnabled(s.waNotifEnabled);
      setAutoReminderEnabled(s.autoReminderEnabled);
      setAlamat(s.alamat);
      setTelepon(s.telepon);
      setEmailLembaga(s.emailLembaga);
    }
  }, []);

  const loadUsers = useCallback(async () => {
    setUsersLoading(true);
    setUsersError(null);
    try {
      const res = await listUsersAdmin({ page: usersPage, limit: 10 });
      setUsers(res.data);
      setUsersMeta(res.pagination);
    } catch (err) {
      setUsersError(extractErrorMessage(err));
    } finally {
      setUsersLoading(false);
    }
  }, [usersPage]);

  useEffect(() => {
    void loadSettings();
    void loadUsers();
  }, [loadSettings, loadUsers]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = pengaturanSchema.safeParse({
      namaLembaga,
      motto,
      tahunAjaranAktif,
      vaPrefix,
      waNotifEnabled,
      autoReminderEnabled,
      alamat,
      telepon,
      emailLembaga,
    });
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || 'Periksa konfigurasi sistem.', 'warning');
      return;
    }
    setSavingSettings(true);
    try {
      await savePengaturanSistem(parsed.data);
      await refreshSettings();
      showToast('Konfigurasi sistem berhasil disimpan ke database.');
    } catch (err) {
      showToast(extractErrorMessage(err), 'warning');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = createUserSchema.safeParse({
      email: uEmail,
      password: uPassword,
      fullName: uFullName,
      role: uRole,
      phone: uPhone,
    });
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || 'Periksa data pengguna.', 'warning');
      return;
    }
    try {
      await createUserAdmin(parsed.data);
      showToast(`Akun ${parsed.data.email} berhasil dibuat.`);
      setShowUserModal(false);
      setUEmail('');
      setUPassword('');
      setUFullName('');
      setUPhone('');
      await loadUsers();
    } catch (err) {
      showToast(extractErrorMessage(err), 'warning');
    }
  };

  return (
    <AppShell
      profileName="Administrator"
      profileSubtitle="Super Admin"
      profileIcon="settings"
      showActiveDot
      navItems={getAdminNavItems('/pengaturan', navigate)}
      navLabel="Menu Utama"
      bottomBoxTitle="Tahun Ajaran"
      bottomBoxValue={tahunAjaranAktif}
      headerTitle="Pengaturan Sistem & Manajemen Pengguna"
      headerSubtitle="Konfigurasi lembaga, periode akademik aktif, serta pengelolaan akun & RBAC"
      showDateAndNotif
      headerActions={
        <button
          type="button"
          onClick={() => setShowUserModal(true)}
          className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md"
        >
          + Buat Akun User
        </button>
      }
    >
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
        <form
          onSubmit={handleSaveSettings}
          className="lg:col-span-5 bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-3"
        >
          <h2 className="font-headline text-headline-sm">Preferensi Lembaga</h2>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Nama Lembaga</span>
            <input value={namaLembaga} onChange={(e) => setNamaLembaga(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Motto</span>
            <input value={motto} onChange={(e) => setMotto(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Tahun Ajaran Aktif</span>
              <select value={tahunAjaranAktif} onChange={(e) => setTahunAjaranAktif(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm">
                <option value="2024/2025 Genap">2024/2025 Genap</option>
                <option value="2025/2026 Ganjil">2025/2026 Ganjil</option>
                <option value="2025/2026 Genap">2025/2026 Genap</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Prefix VA</span>
              <input value={vaPrefix} onChange={(e) => setVaPrefix(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
            </label>
          </div>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Email Lembaga</span>
            <input type="email" value={emailLembaga} onChange={(e) => setEmailLembaga(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Telepon</span>
            <input value={telepon} onChange={(e) => setTelepon(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
          </label>
          <label className="flex items-center gap-2 text-body-sm">
            <input type="checkbox" checked={waNotifEnabled} onChange={(e) => setWaNotifEnabled(e.target.checked)} />
            <span>Aktifkan notifikasi WhatsApp gateway</span>
          </label>
          <label className="flex items-center gap-2 text-body-sm">
            <input type="checkbox" checked={autoReminderEnabled} onChange={(e) => setAutoReminderEnabled(e.target.checked)} />
            <span>Reminder otomatis tagihan SPP</span>
          </label>
          <button
            type="submit"
            disabled={savingSettings}
            className="mt-2 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md disabled:opacity-50"
          >
            {savingSettings ? 'Menyimpan...' : 'Simpan Pengaturan'}
          </button>
        </form>

        <article className="lg:col-span-7 bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-3">
          <h2 className="font-headline text-headline-sm">Manajemen Akun &amp; Role (RBAC)</h2>
          {usersError && <ErrorBanner message={usersError} onRetry={() => void loadUsers()} />}
          {usersLoading ? (
            <LoadingState />
          ) : users.length === 0 ? (
            <EmptyState title="Belum ada akun pengguna terdaftar" />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-body-sm">
                  <thead>
                    <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-label-sm">
                      <th className="py-2 pr-3">Nama</th>
                      <th className="py-2 pr-3">Email</th>
                      <th className="py-2 pr-3">Role</th>
                      <th className="py-2 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant">
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="py-2.5 pr-3 font-title">{u.fullName}</td>
                        <td className="py-2.5 pr-3 text-light-on-surface-variant">{u.email}</td>
                        <td className="py-2.5 pr-3">
                          <select
                            value={u.role}
                            onChange={async (e) => {
                              try {
                                await updateUserAdmin(u.id, { role: e.target.value as UserRole });
                                showToast(`Role ${u.fullName} diperbarui.`);
                                await loadUsers();
                              } catch (err) {
                                showToast(extractErrorMessage(err), 'warning');
                              }
                            }}
                            className="rounded border border-light-outline-variant px-2 py-1 text-body-sm"
                          >
                            {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => (
                              <option key={r} value={r}>
                                {ROLE_LABELS[r].name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-2.5 text-right">
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await updateUserAdmin(u.id, { isActive: !u.isActive });
                                showToast(`Status akun ${u.fullName} diperbarui.`, 'info');
                                await loadUsers();
                              } catch (err) {
                                showToast(extractErrorMessage(err), 'warning');
                              }
                            }}
                            className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                              u.isActive
                                ? 'bg-success-container text-on-success-container'
                                : 'bg-danger-container text-on-danger-container'
                            }`}
                          >
                            {u.isActive ? 'Aktif' : 'Nonaktif'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <PaginationBar pagination={usersMeta} onPageChange={setUsersPage} />
            </>
          )}
        </article>
      </section>

      {showUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-light-surface border border-light-outline-variant rounded-md max-w-md w-full p-gutter-lg shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
              <h3 className="font-headline text-headline-sm">Buat Akun Pengguna Baru</h3>
              <button type="button" onClick={() => setShowUserModal(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleCreateUser} className="mt-4 flex flex-col gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Nama Lengkap *</span>
                <input required value={uFullName} onChange={(e) => setUFullName(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Email *</span>
                <input type="email" required value={uEmail} onChange={(e) => setUEmail(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Kata Sandi Sementara (min. 8 karakter) *</span>
                <input type="password" required minLength={8} value={uPassword} onChange={(e) => setUPassword(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Role *</span>
                <select value={uRole} onChange={(e) => setURole(e.target.value as UserRole)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm">
                  {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => (
                    <option key={r} value={r}>
                      {ROLE_LABELS[r].name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">No. HP</span>
                <input value={uPhone} onChange={(e) => setUPhone(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowUserModal(false)} className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-md">
                  Batal
                </button>
                <button type="submit" className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md">
                  Buat Akun
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
};
