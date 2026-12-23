import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AppShell, SidebarNavItem } from '../components/AppShell';
import {
  EmptyState,
  ErrorBanner,
  LoadingState,
  PaginationBar,
} from '../components/ui/DataFeedback';
import { useAuth } from '../context/AuthContext';
import { useSiap } from '../context/SiapContext';
import { extractErrorMessage } from '../lib/constants';
import { setoranSchema } from '../schemas/domain';
import {
  createSetoran,
  deleteSetoran,
  listHalaqah,
  listSantri,
  listSetoran,
} from '../services/pesantrenService';
import { HalaqahRecord, PaginationMeta, SantriRecord, SetoranRecord } from '../types';
import { downloadCsvFile } from '../utils/exportLocal';

const DEFAULT_META: PaginationMeta = { page: 1, limit: 15, total: 0, totalPages: 1 };

export const DashboardTahfidzScreen: React.FC = () => {
  const navigate = useNavigate();
  const { tab } = useParams<{ tab?: string }>();
  const { profile } = useAuth();
  const { showToast } = useSiap();

  const activeTab =
    tab === 'target' || tab === 'input-setoran' || tab === 'monitoring' || tab === 'murajaah'
      ? tab
      : 'dashboard';

  const [santriList, setSantriList] = useState<SantriRecord[]>([]);
  const [halaqahList, setHalaqahList] = useState<HalaqahRecord[]>([]);
  const [setoranList, setSetoranList] = useState<SetoranRecord[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(DEFAULT_META);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [santriId, setSantriId] = useState('');
  const [juzSurah, setJuzSurah] = useState('Juz 29 — QS. Al-Mulk (1–30)');
  const [jenis, setJenis] = useState<'Ziyadah' | 'Murajaah'>('Ziyadah');
  const [halaman, setHalaman] = useState(2);
  const [predikat, setPredikat] = useState('Mumtaz (A)');
  const [tanggal, setTanggal] = useState(new Date().toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const jenisFilter = activeTab === 'murajaah' ? 'Murajaah' : 'Semua';
      const [sRes, hRes, stRes] = await Promise.all([
        listSantri({ limit: 100 }),
        listHalaqah(),
        listSetoran({ page, limit: 15, jenis: jenisFilter }),
      ]);
      setSantriList(sRes.data);
      setHalaqahList(hRes);
      setSetoranList(stRes.data);
      setMeta(stRes.pagination);
      if (!santriId && sRes.data[0]) setSantriId(sRes.data[0].id);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [activeTab, page, santriId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const navItems: SidebarNavItem[] = [
    { id: 'dashboard', label: 'Dashboard Tahfidz', icon: 'menu_book', active: activeTab === 'dashboard', onClick: () => navigate('/tahfidz') },
    { id: 'target', label: 'Halaqah & Target', icon: 'track_changes', active: activeTab === 'target', onClick: () => navigate('/tahfidz/target') },
    { id: 'input-setoran', label: 'Input Setoran', icon: 'add_task', active: activeTab === 'input-setoran', onClick: () => navigate('/tahfidz/input-setoran') },
    { id: 'monitoring', label: 'Monitoring Hafalan', icon: 'monitoring', active: activeTab === 'monitoring', onClick: () => navigate('/tahfidz/monitoring') },
    { id: 'murajaah', label: 'Murajaah', icon: 'autorenew', active: activeTab === 'murajaah', onClick: () => navigate('/tahfidz/murajaah') },
  ];

  const handleSaveSetoran = async (e: React.FormEvent) => {
    e.preventDefault();
    const nilai =
      predikat.includes('Mumtaz') ? 97 : predikat.includes('Jayyid Jiddan') ? 92 : 86;

    const parsed = setoranSchema.safeParse({
      santriId,
      juzSurah,
      jenis,
      halaman,
      predikat,
      nilai,
      ustadz: profile?.fullName || 'Ust. H. Ahmad Syafiq',
      tanggal,
    });
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || 'Periksa form setoran.', 'warning');
      return;
    }

    setSaving(true);
    try {
      await createSetoran(parsed.data);
      showToast('Setoran tahfidz disimpan & total hafalan santri otomatis diperbarui.');
      await loadData();
      if (activeTab === 'input-setoran') navigate('/tahfidz/monitoring');
    } catch (err) {
      showToast(extractErrorMessage(err), 'warning');
    } finally {
      setSaving(false);
    }
  };

  const totalHalaman = santriList.reduce((acc, s) => acc + s.hafalanHalaman, 0);
  const top5 = [...santriList].sort((a, b) => b.hafalanHalaman - a.hafalanHalaman).slice(0, 5);

  return (
    <AppShell
      profileName="Koordinator Tahfidz"
      profileSubtitle="Program Tahfidz Al-Qur'an"
      profileIcon="menu_book"
      navItems={navItems}
      navLabel="Menu Tahfidz"
      bottomBoxTitle="Total Halaqah"
      bottomBoxValue={`${halaqahList.length} Halaqah Aktif`}
      showBackToAdmin
      headerTitle="Dashboard Tahfidz"
      headerSubtitle="Monitoring setoran ziyadah, murajaah, dan capaian hafalan santri"
      headerActions={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              downloadCsvFile(
                'Rekap_Setoran_Tahfidz',
                ['Santri', 'Kelas', 'Juz/Surah', 'Jenis', 'Halaman', 'Predikat', 'Nilai', 'Ustadz', 'Tanggal'],
                setoranList.map((s) => [s.santriNama, s.kelas, s.juzSurah, s.jenis, s.halaman, s.predikat, s.nilai, s.ustadz, s.tanggal])
              )
            }
            className="px-3 py-2 rounded border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container-low"
          >
            Ekspor CSV
          </button>
          <button
            type="button"
            onClick={() => navigate('/tahfidz/input-setoran')}
            className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary"
          >
            + Input Setoran
          </button>
        </div>
      }
    >
      {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
          <span className="font-label text-label-sm text-light-on-surface-variant">Total Halaman Terkumpul</span>
          <p className="font-headline text-headline-lg text-light-primary-container tabular-nums mt-1">
            {totalHalaman.toLocaleString('id-ID')}
          </p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
          <span className="font-label text-label-sm text-light-on-surface-variant">Total Catatan Setoran</span>
          <p className="font-headline text-headline-lg tabular-nums mt-1">{meta.total}</p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
          <span className="font-label text-label-sm text-light-on-surface-variant">Halaqah Aktif</span>
          <p className="font-headline text-headline-lg tabular-nums mt-1">{halaqahList.length}</p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
          <span className="font-label text-label-sm text-light-on-surface-variant">Santri Terpantau</span>
          <p className="font-headline text-headline-lg tabular-nums mt-1">{santriList.length}</p>
        </article>
      </section>

      {loading ? (
        <LoadingState />
      ) : activeTab === 'input-setoran' ? (
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg max-w-2xl">
          <h2 className="font-headline text-headline-sm mb-4">Catat Setoran Hafalan Baru</h2>
          <form onSubmit={handleSaveSetoran} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="font-label text-label-sm">Pilih Santri *</span>
              <select required value={santriId} onChange={(e) => setSantriId(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-md">
                {santriList.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nama} — {s.kelas} ({s.hafalanHalaman} hal)
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="font-label text-label-sm">Juz / Surah &amp; Ayat *</span>
              <input required value={juzSurah} onChange={(e) => setJuzSurah(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-md" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Jenis Setoran</span>
              <select value={jenis} onChange={(e) => setJenis(e.target.value as 'Ziyadah' | 'Murajaah')} className="rounded border border-light-outline-variant px-3 py-2 text-body-md">
                <option value="Ziyadah">Ziyadah</option>
                <option value="Murajaah">Murajaah</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Jumlah Halaman</span>
              <input type="number" min={1} max={50} value={halaman} onChange={(e) => setHalaman(Number(e.target.value))} className="rounded border border-light-outline-variant px-3 py-2 text-body-md" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Predikat</span>
              <select value={predikat} onChange={(e) => setPredikat(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-md">
                <option value="Mumtaz (A)">Mumtaz (A) — 97</option>
                <option value="Jayyid Jiddan (B+)">Jayyid Jiddan (B+) — 92</option>
                <option value="Jayyid (B)">Jayyid (B) — 86</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Tanggal Setoran</span>
              <input type="date" value={tanggal} onChange={(e) => setTanggal(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-md" />
            </label>
            <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
              <button type="submit" disabled={saving} className="px-5 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md disabled:opacity-50">
                {saving ? 'Menyimpan...' : 'Simpan Setoran'}
              </button>
            </div>
          </form>
        </article>
      ) : activeTab === 'target' ? (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          {halaqahList.length === 0 ? (
            <EmptyState title="Belum ada data halaqah" />
          ) : (
            halaqahList.map((h) => (
              <article key={h.id} className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-2">
                <h3 className="font-headline text-headline-sm">{h.nama}</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">{h.program}</p>
                <p className="font-body text-body-sm">Pembina: <strong>{h.pembinaNama}</strong></p>
                <p className="font-body text-body-sm">Lokasi: {h.lokasi} • {h.jadwal}</p>
                <span className="self-start mt-1 px-2.5 py-0.5 rounded-full bg-light-primary-soft text-light-on-primary-soft font-label text-label-sm">
                  Target {h.targetJuz} Juz
                </span>
              </article>
            ))
          )}
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
          <article className="lg:col-span-8 bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-3">
            <h2 className="font-headline text-headline-sm">
              {activeTab === 'murajaah' ? 'Riwayat Murajaah' : 'Riwayat Setoran Tahfidz'}
            </h2>
            {setoranList.length === 0 ? (
              <EmptyState title="Belum ada catatan setoran" />
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-body-sm">
                    <thead>
                      <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-label-sm">
                        <th className="py-2 pr-3">Santri</th>
                        <th className="py-2 pr-3">Juz / Surah</th>
                        <th className="py-2 pr-3">Jenis</th>
                        <th className="py-2 pr-3">Hal</th>
                        <th className="py-2 pr-3">Nilai</th>
                        <th className="py-2 pr-3">Tanggal</th>
                        <th className="py-2 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant">
                      {setoranList.map((st) => (
                        <tr key={st.id}>
                          <td className="py-2.5 pr-3 font-title">{st.santriNama}</td>
                          <td className="py-2.5 pr-3">{st.juzSurah}</td>
                          <td className="py-2.5 pr-3">
                            <span
                              className={`px-2 py-0.5 rounded-full font-label text-label-sm ${
                                st.jenis === 'Ziyadah'
                                  ? 'bg-success-container text-on-success-container'
                                  : 'bg-info-container text-on-info-container'
                              }`}
                            >
                              {st.jenis}
                            </span>
                          </td>
                          <td className="py-2.5 pr-3 tabular-nums">{st.halaman}</td>
                          <td className="py-2.5 pr-3 tabular-nums">{st.nilai}</td>
                          <td className="py-2.5 pr-3 whitespace-nowrap">{st.tanggal}</td>
                          <td className="py-2.5 text-right">
                            <button
                              type="button"
                              onClick={async () => {
                                if (!window.confirm(`Hapus setoran ${st.santriNama}?`)) return;
                                try {
                                  await deleteSetoran(st.id);
                                  showToast('Setoran dihapus.', 'info');
                                  await loadData();
                                } catch (err) {
                                  showToast(extractErrorMessage(err), 'warning');
                                }
                              }}
                              className="text-danger font-label text-label-sm hover:underline"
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

          <article className="lg:col-span-4 bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-3">
            <h2 className="font-headline text-headline-sm">Top 5 Capaian Hafalan</h2>
            <ul className="divide-y divide-light-outline-variant">
              {top5.map((s, idx) => (
                <li key={s.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-title text-title-md truncate">
                      {idx + 1}. {s.nama}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {s.kelas} • {s.juzSelesai} juz
                    </p>
                  </div>
                  <span className="font-label text-label-md text-light-primary-container tabular-nums shrink-0">
                    {s.hafalanHalaman} hal
                  </span>
                </li>
              ))}
            </ul>
          </article>
        </div>
      )}
    </AppShell>
  );
};
