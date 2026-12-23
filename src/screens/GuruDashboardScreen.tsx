import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell, SidebarNavItem } from '../components/AppShell';
import { EmptyState, ErrorBanner, LoadingState } from '../components/ui/DataFeedback';
import { useAuth } from '../context/AuthContext';
import { useSiap } from '../context/SiapContext';
import { extractErrorMessage } from '../lib/constants';
import { setoranSchema } from '../schemas/domain';
import {
  createSetoran,
  listHalaqah,
  listJadwal,
  listSantri,
  listSetoran,
} from '../services/pesantrenService';
import {
  HalaqahRecord,
  JadwalPelajaranRecord,
  SantriRecord,
  SetoranRecord,
} from '../types';

export const GuruDashboardScreen: React.FC = () => {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { showToast } = useSiap();

  const [santriList, setSantriList] = useState<SantriRecord[]>([]);
  const [setoranList, setSetoranList] = useState<SetoranRecord[]>([]);
  const [jadwalList, setJadwalList] = useState<JadwalPelajaranRecord[]>([]);
  const [halaqahList, setHalaqahList] = useState<HalaqahRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [santriId, setSantriId] = useState('');
  const [juzSurah, setJuzSurah] = useState('Juz 29 — Al-Mulk');
  const [predikat, setPredikat] = useState('Mumtaz (A)');
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [sRes, stRes, jd, hl] = await Promise.all([
        listSantri({ limit: 100 }),
        listSetoran({ limit: 8 }),
        listJadwal(),
        listHalaqah(),
      ]);
      setSantriList(sRes.data);
      if (!santriId && sRes.data[0]) setSantriId(sRes.data[0].id);
      setSetoranList(stRes.data);
      setJadwalList(jd);
      setHalaqahList(hl);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [santriId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const navItems: SidebarNavItem[] = [
    { id: 'guru-home', label: 'Dashboard Guru', icon: 'home', active: true, onClick: () => navigate('/guru') },
    { id: 'jadwal-mengajar', label: 'Jadwal Mengajar', icon: 'calendar_month', onClick: () => navigate('/akademik/jadwal') },
    { id: 'presensi-hari-ini', label: 'Presensi Hari Ini', icon: 'how_to_reg', onClick: () => navigate('/akademik/presensi') },
    { id: 'input-nilai', label: 'Input Nilai', icon: 'grading', onClick: () => navigate('/akademik/nilai') },
    { id: 'jadwal-tahfidz', label: 'Dashboard Tahfidz', icon: 'menu_book', onClick: () => navigate('/tahfidz') },
    { id: 'input-hafalan', label: 'Input Hafalan', icon: 'add_task', onClick: () => navigate('/tahfidz/input-setoran') },
  ];

  const handleQuickSetoran = async (e: React.FormEvent) => {
    e.preventDefault();
    const nilai =
      predikat.includes('Mumtaz') ? 97 : predikat.includes('Jayyid Jiddan') ? 91 : 85;
    const parsed = setoranSchema.safeParse({
      santriId,
      juzSurah,
      jenis: 'Ziyadah',
      halaman: 2,
      predikat,
      nilai,
      ustadz: profile?.fullName || 'Ust. H. Ahmad Syafiq',
      tanggal: new Date().toISOString().slice(0, 10),
    });
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || 'Periksa form setoran.', 'warning');
      return;
    }
    setSaving(true);
    try {
      await createSetoran(parsed.data);
      showToast('Setoran cepat berhasil disimpan.');
      await loadData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'warning');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell
      profileName={profile?.fullName || 'Guru / Ustadz'}
      profileSubtitle="Guru & Pembina Tahfidz"
      profileIcon="co_present"
      navItems={navItems}
      navLabel="Menu Guru"
      bottomBoxTitle="Halaqah Binaan"
      bottomBoxValue={`${halaqahList.length} Halaqah Aktif`}
      headerTitle="Dashboard Guru / Ustadz"
      headerSubtitle={`Assalamu'alaikum, ${profile?.fullName || 'Ustadz'} — Jadwal mengajar, halaqah, presensi, dan setoran`}
      headerActions={
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => navigate('/akademik/presensi')}
            className="px-3 py-2 rounded border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container-low"
          >
            Isi Presensi
          </button>
          <button
            type="button"
            onClick={() => navigate('/tahfidz/input-setoran')}
            className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md"
          >
            Input Setoran Lengkap
          </button>
        </div>
      }
    >
      {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

      {loading ? (
        <LoadingState />
      ) : (
        <>
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
              <span className="font-label text-label-sm text-light-on-surface-variant">Santri Aktif</span>
              <p className="font-headline text-headline-lg tabular-nums mt-1">{santriList.length}</p>
            </article>
            <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
              <span className="font-label text-label-sm text-light-on-surface-variant">Sesi Mengajar</span>
              <p className="font-headline text-headline-lg tabular-nums mt-1">{jadwalList.length}</p>
            </article>
            <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
              <span className="font-label text-label-sm text-light-on-surface-variant">Setoran Terbaru</span>
              <p className="font-headline text-headline-lg text-light-primary-container tabular-nums mt-1">
                {setoranList.length}
              </p>
            </article>
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
            <form
              onSubmit={handleQuickSetoran}
              className="lg:col-span-5 bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-3"
            >
              <h2 className="font-headline text-headline-sm">Input Setoran Cepat</h2>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Santri</span>
                <select value={santriId} onChange={(e) => setSantriId(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm">
                  {santriList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nama} — {s.kelas}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Juz / Surah</span>
                <input required value={juzSurah} onChange={(e) => setJuzSurah(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Predikat</span>
                <select value={predikat} onChange={(e) => setPredikat(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm">
                  <option value="Mumtaz (A)">Mumtaz (A)</option>
                  <option value="Jayyid Jiddan (B+)">Jayyid Jiddan (B+)</option>
                  <option value="Jayyid (B)">Jayyid (B)</option>
                </select>
              </label>
              <button
                type="submit"
                disabled={saving}
                className="py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md disabled:opacity-50"
              >
                {saving ? 'Menyimpan...' : 'Simpan Setoran'}
              </button>
            </form>

            <article className="lg:col-span-7 bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm">Setoran Hafalan Terbaru</h2>
              {setoranList.length === 0 ? (
                <EmptyState title="Belum ada setoran terbaru" />
              ) : (
                <ul className="divide-y divide-light-outline-variant">
                  {setoranList.map((st) => (
                    <li key={st.id} className="py-2.5 flex items-center justify-between gap-2 text-body-sm">
                      <div>
                        <p className="font-title">{st.santriNama} ({st.kelas})</p>
                        <p className="text-light-on-surface-variant">{st.juzSurah} • {st.jenis} • {st.tanggal}</p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm shrink-0">
                        {st.predikat}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          </section>
        </>
      )}
    </AppShell>
  );
};
