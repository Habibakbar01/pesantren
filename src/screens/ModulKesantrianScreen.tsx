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
import { izinSchema, konselingSchema, pelanggaranSchema } from '../schemas/domain';
import {
  createIzinKeluar,
  createKonseling,
  createPelanggaran,
  listIzinKeluar,
  listKamarAsrama,
  listKonseling,
  listPelanggaran,
  listSantri,
  updateIzinStatus,
  updateKonselingStatus,
  updatePelanggaranStatus,
} from '../services/pesantrenService';
import {
  IzinKeluarRecord,
  KamarAsramaRecord,
  KonselingRecord,
  PaginationMeta,
  PelanggaranRecord,
  SantriRecord,
} from '../types';

const DEFAULT_META: PaginationMeta = { page: 1, limit: 15, total: 0, totalPages: 1 };

export const ModulKesantrianScreen: React.FC = () => {
  const navigate = useNavigate();
  const { tab } = useParams<{ tab?: string }>();
  const { showToast } = useSiap();

  const activeTab =
    tab === 'perizinan' || tab === 'pelanggaran' || tab === 'konseling' ? tab : 'kamar';

  const [santriList, setSantriList] = useState<SantriRecord[]>([]);
  const [kamarList, setKamarList] = useState<KamarAsramaRecord[]>([]);
  const [izinList, setIzinList] = useState<IzinKeluarRecord[]>([]);
  const [izinMeta, setIzinMeta] = useState<PaginationMeta>(DEFAULT_META);
  const [izinPage, setIzinPage] = useState(1);
  const [pelanggaranList, setPelanggaranList] = useState<PelanggaranRecord[]>([]);
  const [konselingList, setKonselingList] = useState<KonselingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showModal, setShowModal] = useState<'izin' | 'pelanggaran' | 'konseling' | null>(null);
  const [selectedSantriId, setSelectedSantriId] = useState('');
  const [keperluan, setKeperluan] = useState('');
  const [jadwalKembali, setJadwalKembali] = useState(() => {
    const d = new Date(Date.now() + 86400000);
    return d.toISOString().slice(0, 16);
  });
  const [kategori, setKategori] = useState('Kedisiplinan');
  const [poin, setPoin] = useState(5);
  const [pembinaan, setPembinaan] = useState('');
  const [konselorNama, setKonselorNama] = useState('Ust. Abdul Mughni');
  const [lokasi, setLokasi] = useState('Ruang BK Asrama');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [sRes, km, iz, pl, kn] = await Promise.all([
        listSantri({ limit: 100 }),
        listKamarAsrama(),
        listIzinKeluar({ page: izinPage, limit: 15 }),
        listPelanggaran(),
        listKonseling(),
      ]);
      setSantriList(sRes.data);
      if (!selectedSantriId && sRes.data[0]) setSelectedSantriId(sRes.data[0].id);
      setKamarList(km);
      setIzinList(iz.data);
      setIzinMeta(iz.pagination);
      setPelanggaranList(pl);
      setKonselingList(kn);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [izinPage, selectedSantriId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const navItems: SidebarNavItem[] = [
    { id: 'kamar', label: 'Kamar & Penempatan', icon: 'bed', active: activeTab === 'kamar', onClick: () => navigate('/kesantrian') },
    { id: 'perizinan', label: 'Perizinan Keluar', icon: 'door_front', active: activeTab === 'perizinan', onClick: () => navigate('/kesantrian/perizinan') },
    { id: 'pelanggaran', label: 'Pelanggaran & Pembinaan', icon: 'gavel', active: activeTab === 'pelanggaran', onClick: () => navigate('/kesantrian/pelanggaran') },
    { id: 'konseling', label: 'Konseling Santri', icon: 'psychology', active: activeTab === 'konseling', onClick: () => navigate('/kesantrian/konseling') },
  ];

  const totalKapasitas = kamarList.reduce((a, b) => a + b.kapasitas, 0);
  const totalTerisi = kamarList.reduce((a, b) => a + (b.terisi ?? 0), 0);
  const okupansiPct = totalKapasitas > 0 ? Math.round((totalTerisi / totalKapasitas) * 1000) / 10 : 0;

  const handleCreateIzin = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = izinSchema.safeParse({
      santriId: selectedSantriId,
      keperluan,
      jadwalKembali,
      status: 'Disetujui',
    });
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || 'Periksa form izin.', 'warning');
      return;
    }
    try {
      await createIzinKeluar(parsed.data);
      showToast('Izin keluar berhasil dicatat.');
      setKeperluan('');
      setShowModal(null);
      await loadData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'warning');
    }
  };

  const handleCreatePelanggaran = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = pelanggaranSchema.safeParse({
      santriId: selectedSantriId,
      kategori,
      deskripsi: keperluan,
      poin,
      pembinaan,
      status: 'Dalam Pantauan',
    });
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || 'Periksa form pelanggaran.', 'warning');
      return;
    }
    try {
      await createPelanggaran(parsed.data);
      showToast('Catatan pembinaan berhasil ditambahkan.');
      setKeperluan('');
      setPembinaan('');
      setShowModal(null);
      await loadData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'warning');
    }
  };

  const handleCreateKonseling = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = konselingSchema.safeParse({
      santriId: selectedSantriId,
      konselorNama,
      topik: keperluan,
      lokasi,
      jadwal: jadwalKembali,
      status: 'Terjadwal',
    });
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || 'Periksa form konseling.', 'warning');
      return;
    }
    try {
      await createKonseling(parsed.data);
      showToast('Jadwal konseling berhasil dibuat.');
      setKeperluan('');
      setShowModal(null);
      await loadData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'warning');
    }
  };

  return (
    <AppShell
      profileName="Musyrif / Kesantrian"
      profileSubtitle="Pembinaan & Asrama"
      profileIcon="home_work"
      navItems={navItems}
      navLabel="Menu Kesantrian"
      bottomBoxTitle="Total Asrama"
      bottomBoxValue={`${kamarList.length} Kamar Aktif`}
      showBackToAdmin
      headerTitle="Modul Kesantrian"
      headerSubtitle="Kamar asrama, perizinan keluar, pelanggaran & pembinaan, serta konseling santri"
      headerActions={
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowModal('izin')}
            className="px-3 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-sm hover:bg-light-primary"
          >
            + Catat Izin
          </button>
          <button
            type="button"
            onClick={() => setShowModal('pelanggaran')}
            className="px-3 py-2 rounded border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container-low"
          >
            + Pembinaan
          </button>
          <button
            type="button"
            onClick={() => setShowModal('konseling')}
            className="px-3 py-2 rounded border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container-low"
          >
            + Konseling
          </button>
        </div>
      }
    >
      {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
          <span className="font-label text-label-sm text-light-on-surface-variant">Okupansi Asrama</span>
          <p className="font-headline text-headline-lg tabular-nums mt-1">
            {totalTerisi} / {totalKapasitas}
          </p>
          <p className="font-body text-body-sm text-success">{okupansiPct}% terisi</p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
          <span className="font-label text-label-sm text-light-on-surface-variant">Izin Keluar Aktif</span>
          <p className="font-headline text-headline-lg text-info tabular-nums mt-1">
            {izinList.filter((i) => i.status === 'Disetujui' || i.status === 'Sedang Keluar').length}
          </p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
          <span className="font-label text-label-sm text-light-on-surface-variant">Catatan Pembinaan</span>
          <p className="font-headline text-headline-lg text-warning tabular-nums mt-1">
            {pelanggaranList.length}
          </p>
        </article>
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
          <span className="font-label text-label-sm text-light-on-surface-variant">Sesi Konseling</span>
          <p className="font-headline text-headline-lg text-light-primary-container tabular-nums mt-1">
            {konselingList.length}
          </p>
        </article>
      </section>

      {loading ? (
        <LoadingState />
      ) : activeTab === 'kamar' ? (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
          {kamarList.length === 0 ? (
            <EmptyState title="Belum ada data kamar asrama" />
          ) : (
            kamarList.map((k) => (
              <article key={k.id} className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-headline text-headline-sm">{k.nama}</h3>
                  <span className="px-2 py-0.5 rounded-full bg-light-primary-soft text-light-on-primary-soft font-label text-label-sm tabular-nums">
                    {k.terisi ?? 0} / {k.kapasitas}
                  </span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant">{k.gedung}</p>
                <p className="font-body text-body-sm">Musyrif: <strong>{k.musyrifNama}</strong></p>
              </article>
            ))
          )}
        </section>
      ) : activeTab === 'perizinan' ? (
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-3">
          <h2 className="font-headline text-headline-sm">Daftar Perizinan Keluar Asrama</h2>
          {izinList.length === 0 ? (
            <EmptyState title="Belum ada data perizinan" />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-body-sm">
                  <thead>
                    <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-label-sm">
                      <th className="py-2 pr-4">Santri</th>
                      <th className="py-2 pr-4">Keperluan</th>
                      <th className="py-2 pr-4">Jadwal Kembali</th>
                      <th className="py-2 pr-4">Status</th>
                      <th className="py-2 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant">
                    {izinList.map((iz) => (
                      <tr key={iz.id}>
                        <td className="py-2.5 pr-4">
                          <div className="font-title">{iz.santriNama}</div>
                          <div className="text-light-on-surface-variant text-[12px]">{iz.kamar}</div>
                        </td>
                        <td className="py-2.5 pr-4">{iz.keperluan}</td>
                        <td className="py-2.5 pr-4 whitespace-nowrap">{iz.jadwalKembali}</td>
                        <td className="py-2.5 pr-4">
                          <span
                            className={`px-2 py-0.5 rounded-full font-label text-label-sm ${
                              iz.status === 'Sudah Kembali'
                                ? 'bg-success-container text-on-success-container'
                                : iz.status === 'Sedang Keluar'
                                  ? 'bg-warning-container text-on-warning-container'
                                  : 'bg-info-container text-on-info-container'
                            }`}
                          >
                            {iz.status}
                          </span>
                        </td>
                        <td className="py-2.5 text-right">
                          {iz.status !== 'Sudah Kembali' && (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await updateIzinStatus(iz.id, 'Sudah Kembali');
                                  showToast(`${iz.santriNama} ditandai sudah kembali.`);
                                  await loadData();
                                } catch (err) {
                                  showToast(extractErrorMessage(err), 'warning');
                                }
                              }}
                              className="px-2.5 py-1 rounded border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container-low"
                            >
                              Tandai Kembali
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <PaginationBar pagination={izinMeta} onPageChange={setIzinPage} />
            </>
          )}
        </article>
      ) : activeTab === 'pelanggaran' ? (
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-3">
          <h2 className="font-headline text-headline-sm">Catatan Kedisiplinan &amp; Pembinaan</h2>
          {pelanggaranList.length === 0 ? (
            <EmptyState title="Belum ada catatan pelanggaran" />
          ) : (
            <ul className="divide-y divide-light-outline-variant">
              {pelanggaranList.map((pl) => (
                <li key={pl.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-title text-title-md">
                      {pl.santriNama} ({pl.kelas}) — {pl.deskripsi}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {pl.kategori} • {pl.poin} poin • Pembinaan: {pl.pembinaan} • {pl.tanggal}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                        pl.status === 'Selesai Dibina'
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      {pl.status}
                    </span>
                    {pl.status !== 'Selesai Dibina' && (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await updatePelanggaranStatus(pl.id, 'Selesai Dibina');
                            showToast('Status pembinaan diselesaikan.');
                            await loadData();
                          } catch (err) {
                            showToast(extractErrorMessage(err), 'warning');
                          }
                        }}
                        className="px-2.5 py-1 rounded border border-light-outline-variant font-label text-label-sm"
                      >
                        Selesaikan
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </article>
      ) : (
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-3">
          <h2 className="font-headline text-headline-sm">Jadwal Konseling Santri</h2>
          {konselingList.length === 0 ? (
            <EmptyState title="Belum ada jadwal konseling" />
          ) : (
            <ul className="divide-y divide-light-outline-variant">
              {konselingList.map((kn) => (
                <li key={kn.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-title text-title-md">
                      {kn.topik} — {kn.santriNama}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {kn.konselorNama} • {kn.lokasi} • {kn.jadwal}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-info-container text-on-info-container font-label text-label-sm">
                      {kn.status}
                    </span>
                    {kn.status !== 'Selesai' && (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await updateKonselingStatus(kn.id, 'Selesai');
                            showToast('Sesi konseling ditandai selesai.');
                            await loadData();
                          } catch (err) {
                            showToast(extractErrorMessage(err), 'warning');
                          }
                        }}
                        className="px-2.5 py-1 rounded border border-light-outline-variant font-label text-label-sm"
                      >
                        Selesai
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </article>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-light-surface border border-light-outline-variant rounded-md max-w-md w-full p-gutter-lg shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
              <h3 className="font-headline text-headline-sm">
                {showModal === 'izin'
                  ? 'Catat Izin Keluar'
                  : showModal === 'pelanggaran'
                    ? 'Catat Pelanggaran & Pembinaan'
                    : 'Jadwalkan Konseling'}
              </h3>
              <button type="button" onClick={() => setShowModal(null)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form
              onSubmit={
                showModal === 'izin'
                  ? handleCreateIzin
                  : showModal === 'pelanggaran'
                    ? handleCreatePelanggaran
                    : handleCreateKonseling
              }
              className="mt-4 flex flex-col gap-3"
            >
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Santri *</span>
                <select value={selectedSantriId} onChange={(e) => setSelectedSantriId(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm">
                  {santriList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nama} — {s.kelas}
                    </option>
                  ))}
                </select>
              </label>

              {showModal === 'pelanggaran' && (
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm">Kategori</span>
                    <input value={kategori} onChange={(e) => setKategori(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm">Poin</span>
                    <input type="number" min={0} value={poin} onChange={(e) => setPoin(Number(e.target.value))} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
                  </label>
                </div>
              )}

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">
                  {showModal === 'izin'
                    ? 'Keperluan Izin *'
                    : showModal === 'pelanggaran'
                      ? 'Deskripsi Pelanggaran *'
                      : 'Topik Konseling *'}
                </span>
                <input required value={keperluan} onChange={(e) => setKeperluan(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
              </label>

              {showModal === 'pelanggaran' && (
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm">Tindakan Pembinaan *</span>
                  <input required value={pembinaan} onChange={(e) => setPembinaan(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
                </label>
              )}

              {showModal === 'konseling' && (
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm">Konselor</span>
                    <input value={konselorNama} onChange={(e) => setKonselorNama(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm">Lokasi</span>
                    <input value={lokasi} onChange={(e) => setLokasi(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
                  </label>
                </div>
              )}

              {showModal !== 'pelanggaran' && (
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm">
                    {showModal === 'izin' ? 'Jadwal Kembali *' : 'Jadwal Konseling *'}
                  </span>
                  <input type="datetime-local" required value={jadwalKembali} onChange={(e) => setJadwalKembali(e.target.value)} className="rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
                </label>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(null)} className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-md">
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
