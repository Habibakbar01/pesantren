import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AppShell, SidebarNavItem } from '../components/AppShell';
import { EmptyState, ErrorBanner, LoadingState } from '../components/ui/DataFeedback';
import { useSiap } from '../context/SiapContext';
import { extractErrorMessage } from '../lib/constants';
import { nilaiSchema } from '../schemas/domain';
import {
  createNilaiRapor,
  listJadwal,
  listKelasOptions,
  listNilaiRapor,
  listPresensi,
  listSantri,
  updateNilaiRapor,
  upsertPresensi,
} from '../services/pesantrenService';
import {
  JadwalPelajaranRecord,
  NilaiRaporRecord,
  PresensiKelasRecord,
  SantriRecord,
} from '../types';

export const ModulAkademikScreen: React.FC = () => {
  const navigate = useNavigate();
  const { tab } = useParams<{ tab?: string }>();
  const { showToast } = useSiap();

  const activeTab =
    tab === 'presensi' || tab === 'nilai' || tab === 'kalender' ? tab : 'jadwal';

  const [kelasOptions, setKelasOptions] = useState<string[]>(['XI IPA 1', 'XI IPA 2', 'X IPA 1']);
  const [selectedKelas, setSelectedKelas] = useState('Semua');
  const [tanggal, setTanggal] = useState(new Date().toISOString().slice(0, 10));

  const [jadwal, setJadwal] = useState<JadwalPelajaranRecord[]>([]);
  const [presensi, setPresensi] = useState<PresensiKelasRecord[]>([]);
  const [nilai, setNilai] = useState<NilaiRaporRecord[]>([]);
  const [santriOpts, setSantriOpts] = useState<SantriRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editUts, setEditUts] = useState(85);
  const [editUas, setEditUas] = useState(88);

  const [showAddNilai, setShowAddNilai] = useState(false);
  const [newSantriId, setNewSantriId] = useState('');
  const [newMapel, setNewMapel] = useState("Tafsir Al-Qur'an");
  const [newUts, setNewUts] = useState(85);
  const [newUas, setNewUas] = useState(88);

  useEffect(() => {
    void listKelasOptions().then((opts) => setKelasOptions(opts));
    void listSantri({ limit: 100 }).then((r) => {
      setSantriOpts(r.data);
      if (r.data[0]) setNewSantriId(r.data[0].id);
    });
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [jd, pr, nl] = await Promise.all([
        listJadwal(selectedKelas),
        listPresensi(tanggal, selectedKelas),
        listNilaiRapor({ kelas: selectedKelas }),
      ]);
      setJadwal(jd);
      setPresensi(pr);
      setNilai(nl);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [selectedKelas, tanggal]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const navItems: SidebarNavItem[] = [
    { id: 'jadwal', label: 'Jadwal Pelajaran', icon: 'calendar_view_week', active: activeTab === 'jadwal', onClick: () => navigate('/akademik/jadwal') },
    { id: 'presensi', label: 'Presensi Harian', icon: 'fact_check', active: activeTab === 'presensi', onClick: () => navigate('/akademik/presensi') },
    { id: 'nilai', label: 'Input Nilai & Rapor', icon: 'grading', active: activeTab === 'nilai', onClick: () => navigate('/akademik/nilai') },
    { id: 'kalender', label: 'Kalender Akademik', icon: 'event_note', active: activeTab === 'kalender', onClick: () => navigate('/akademik/kalender') },
  ];

  const handleStatusChange = async (
    row: PresensiKelasRecord,
    nextStatus: PresensiKelasRecord['status']
  ) => {
    try {
      await upsertPresensi(row.santriId, tanggal, nextStatus);
      setPresensi((prev) =>
        prev.map((p) => (p.santriId === row.santriId ? { ...p, status: nextStatus } : p))
      );
      showToast(`Presensi ${row.nama} disimpan: ${nextStatus}.`);
    } catch (err) {
      showToast(extractErrorMessage(err), 'warning');
    }
  };

  const handleSaveEditNilai = async (id: string) => {
    const parsed = nilaiSchema.safeParse({ uts: editUts, uas: editUas });
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || 'Nilai harus 0–100.', 'warning');
      return;
    }
    try {
      await updateNilaiRapor(id, parsed.data.uts, parsed.data.uas);
      showToast('Nilai diperbarui & predikat dihitung ulang oleh database.');
      setEditingId(null);
      await loadData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'warning');
    }
  };

  const handleCreateNilai = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = nilaiSchema.safeParse({ uts: newUts, uas: newUas });
    if (!parsed.success || !newSantriId) {
      showToast('Periksa pilihan santri dan rentang nilai (0–100).', 'warning');
      return;
    }
    try {
      await createNilaiRapor({
        santriId: newSantriId,
        mapelNama: newMapel,
        uts: parsed.data.uts,
        uas: parsed.data.uas,
      });
      showToast('Nilai baru berhasil disimpan.');
      setShowAddNilai(false);
      await loadData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'warning');
    }
  };

  const hadirCount = presensi.filter((p) => p.status === 'Hadir').length;
  const presensiPct = presensi.length > 0 ? Math.round((hadirCount / presensi.length) * 1000) / 10 : 0;

  return (
    <AppShell
      profileName="Bidang Akademik"
      profileSubtitle="Kurikulum & Penilaian"
      profileIcon="school"
      navItems={navItems}
      navLabel="Menu Akademik"
      bottomBoxTitle="Semester Aktif"
      bottomBoxValue="Genap 2024/2025"
      showBackToAdmin
      headerTitle="Modul Akademik"
      headerSubtitle="Jadwal pelajaran, presensi harian, penilaian UTS/UAS, dan rapor santri"
      headerActions={
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <select
            value={selectedKelas}
            onChange={(e) => setSelectedKelas(e.target.value)}
            aria-label="Pilih Kelas"
            className="px-3 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant font-label text-label-md"
          >
            <option value="Semua">Semua Kelas</option>
            {kelasOptions.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">print</span>
            <span>Cetak</span>
          </button>
        </div>
      }
    >
      {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
          <span className="font-label text-label-sm text-light-on-surface-variant">Sesi Jadwal</span>
          <p className="font-headline text-headline-lg tabular-nums mt-1">{jadwal.length}</p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
          <span className="font-label text-label-sm text-light-on-surface-variant">Presensi ({tanggal})</span>
          <p className="font-headline text-headline-lg text-success tabular-nums mt-1">{presensiPct}%</p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
          <span className="font-label text-label-sm text-light-on-surface-variant">Data Nilai Tercatat</span>
          <p className="font-headline text-headline-lg tabular-nums mt-1">{nilai.length}</p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
          <span className="font-label text-label-sm text-light-on-surface-variant">Rata-rata Nilai Akhir</span>
          <p className="font-headline text-headline-lg text-light-primary-container tabular-nums mt-1">
            {nilai.length > 0
              ? Math.round((nilai.reduce((a, b) => a + b.akhir, 0) / nilai.length) * 10) / 10
              : 0}
          </p>
        </article>
      </section>

      {loading ? (
        <LoadingState />
      ) : activeTab === 'jadwal' ? (
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
          <h2 className="font-headline text-headline-sm mb-3">Jadwal Pelajaran</h2>
          {jadwal.length === 0 ? (
            <EmptyState title="Belum ada jadwal untuk filter kelas ini" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-body-sm">
                <thead>
                  <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-label-sm">
                    <th className="py-2.5 pr-4">Hari</th>
                    <th className="py-2.5 pr-4">Jam</th>
                    <th className="py-2.5 pr-4">Kelas</th>
                    <th className="py-2.5 pr-4">Mata Pelajaran</th>
                    <th className="py-2.5 pr-4">Pengajar</th>
                    <th className="py-2.5 pr-4">Ruang</th>
                    <th className="py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {jadwal.map((j) => (
                    <tr key={j.id}>
                      <td className="py-2.5 pr-4">{j.hari}</td>
                      <td className="py-2.5 pr-4 font-mono tabular-nums">{j.jam}</td>
                      <td className="py-2.5 pr-4">{j.kelas}</td>
                      <td className="py-2.5 pr-4 font-title">{j.mapel}</td>
                      <td className="py-2.5 pr-4">{j.pengajar}</td>
                      <td className="py-2.5 pr-4">{j.ruang}</td>
                      <td className="py-2.5">
                        <span className="px-2 py-0.5 rounded-full bg-light-primary-soft text-light-on-primary-soft font-label text-label-sm">
                          {j.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </article>
      ) : activeTab === 'presensi' ? (
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-headline text-headline-sm">Presensi Harian Santri</h2>
            <input
              type="date"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              className="px-3 py-1.5 rounded border border-light-outline-variant text-body-sm"
            />
          </div>
          {presensi.length === 0 ? (
            <EmptyState title="Tidak ada santri pada kelas ini" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-body-sm">
                <thead>
                  <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-label-sm">
                    <th className="py-2.5 pr-4">NIS</th>
                    <th className="py-2.5 pr-4">Nama Santri</th>
                    <th className="py-2.5 pr-4">Kelas</th>
                    <th className="py-2.5">Status Kehadiran</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {presensi.map((p) => (
                    <tr key={p.santriId}>
                      <td className="py-2.5 pr-4 font-mono tabular-nums">{p.nis}</td>
                      <td className="py-2.5 pr-4 font-title">{p.nama}</td>
                      <td className="py-2.5 pr-4">{p.kelas}</td>
                      <td className="py-2.5">
                        <div className="flex flex-wrap gap-1.5">
                          {(['Hadir', 'Izin', 'Sakit', 'Alpa'] as const).map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => void handleStatusChange(p, st)}
                              className={`px-2.5 py-1 rounded font-label text-label-sm border transition-colors ${
                                p.status === st
                                  ? st === 'Hadir'
                                    ? 'bg-success-container text-on-success-container border-success/40'
                                    : st === 'Alpa'
                                      ? 'bg-danger-container text-on-danger-container border-danger/40'
                                      : 'bg-warning-container text-on-warning-container border-warning/40'
                                  : 'border-light-outline-variant hover:bg-light-surface-container-low'
                              }`}
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </article>
      ) : activeTab === 'nilai' ? (
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-headline text-headline-sm">Input Nilai UTS / UAS &amp; Rapor</h2>
            <button
              type="button"
              onClick={() => setShowAddNilai(true)}
              className="px-3 py-1.5 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-sm"
            >
              + Tambah Nilai
            </button>
          </div>
          {nilai.length === 0 ? (
            <EmptyState title="Belum ada nilai tercatat" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-body-sm">
                <thead>
                  <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-label-sm">
                    <th className="py-2.5 pr-4">Santri</th>
                    <th className="py-2.5 pr-4">Kelas</th>
                    <th className="py-2.5 pr-4">Mata Pelajaran</th>
                    <th className="py-2.5 pr-4">UTS</th>
                    <th className="py-2.5 pr-4">UAS</th>
                    <th className="py-2.5 pr-4">Akhir</th>
                    <th className="py-2.5 pr-4">Predikat</th>
                    <th className="py-2.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {nilai.map((n) => (
                    <tr key={n.id}>
                      <td className="py-2.5 pr-4 font-title">{n.santriNama}</td>
                      <td className="py-2.5 pr-4">{n.kelas}</td>
                      <td className="py-2.5 pr-4">{n.mapel}</td>
                      <td className="py-2.5 pr-4 tabular-nums">
                        {editingId === n.id ? (
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={editUts}
                            onChange={(e) => setEditUts(Number(e.target.value))}
                            className="w-16 rounded border border-light-outline-variant px-2 py-1"
                          />
                        ) : (
                          n.uts
                        )}
                      </td>
                      <td className="py-2.5 pr-4 tabular-nums">
                        {editingId === n.id ? (
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={editUas}
                            onChange={(e) => setEditUas(Number(e.target.value))}
                            className="w-16 rounded border border-light-outline-variant px-2 py-1"
                          />
                        ) : (
                          n.uas
                        )}
                      </td>
                      <td className="py-2.5 pr-4 font-semibold tabular-nums">{n.akhir}</td>
                      <td className="py-2.5 pr-4">
                        <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                          {n.predikat}
                        </span>
                      </td>
                      <td className="py-2.5 text-right">
                        {editingId === n.id ? (
                          <div className="flex justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => void handleSaveEditNilai(n.id)}
                              className="px-2 py-1 rounded bg-light-primary-container text-white font-label text-label-sm"
                            >
                              Simpan
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="px-2 py-1 rounded border border-light-outline-variant font-label text-label-sm"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(n.id);
                              setEditUts(n.uts);
                              setEditUas(n.uas);
                            }}
                            className="px-2.5 py-1 rounded border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container-low"
                          >
                            Edit
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </article>
      ) : (
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
          <h2 className="font-headline text-headline-sm mb-3">Kalender Akademik</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Agenda akademik semester aktif dikelola melalui entitas <strong>Data Tahun Ajaran</strong> pada Master Data.
          </p>
          <button
            type="button"
            onClick={() => navigate('/admin/master-data/tahun-ajaran')}
            className="mt-3 px-4 py-2 rounded border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container-low"
          >
            Buka Data Tahun Ajaran
          </button>
        </article>
      )}

      {showAddNilai && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-light-surface border border-light-outline-variant rounded-md max-w-md w-full p-gutter-lg shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
              <h3 className="font-headline text-headline-sm">Tambah Nilai Rapor</h3>
              <button type="button" onClick={() => setShowAddNilai(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleCreateNilai} className="mt-4 flex flex-col gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Santri</span>
                <select value={newSantriId} onChange={(e) => setNewSantriId(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm">
                  {santriOpts.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nama} ({s.kelas})
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Mata Pelajaran</span>
                <input required value={newMapel} onChange={(e) => setNewMapel(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm">Nilai UTS</span>
                  <input type="number" min={0} max={100} value={newUts} onChange={(e) => setNewUts(Number(e.target.value))} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm">Nilai UAS</span>
                  <input type="number" min={0} max={100} value={newUas} onChange={(e) => setNewUas(Number(e.target.value))} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddNilai(false)} className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-md">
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
