import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AppShell, SidebarNavItem } from '../components/AppShell';
import { EmptyState, ErrorBanner, LoadingState } from '../components/ui/DataFeedback';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage, formatRupiah } from '../lib/constants';
import {
  listMySantri,
  listNilaiRapor,
  listPengumuman,
  listSetoran,
  listTransaksi,
} from '../services/pesantrenService';
import {
  NilaiRaporRecord,
  PengumumanRecord,
  SantriRecord,
  SetoranRecord,
  TransaksiSppRecord,
} from '../types';

export const PortalWaliScreen: React.FC = () => {
  const navigate = useNavigate();
  const { tab } = useParams<{ tab?: string }>();
  const { profile } = useAuth();

  const activeTab =
    tab === 'progress-hafalan' || tab === 'nilai' || tab === 'pengumuman' ? tab : 'dashboard';

  const [childrenList, setChildrenList] = useState<SantriRecord[]>([]);
  const [selectedChildId, setSelectedChildId] = useState('');
  const [setoran, setSetoran] = useState<SetoranRecord[]>([]);
  const [nilai, setNilai] = useState<NilaiRaporRecord[]>([]);
  const [transaksi, setTransaksi] = useState<TransaksiSppRecord[]>([]);
  const [pengumuman, setPengumuman] = useState<PengumumanRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadChildren = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await listMySantri();
      setChildrenList(list);
      const initial =
        list.find((s) => s.waliProfileId === profile?.id) || list[0] || null;
      if (initial) setSelectedChildId(initial.id);
      setPengumuman(await listPengumuman());
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [profile?.id]);

  useEffect(() => {
    void loadChildren();
  }, [loadChildren]);

  const activeChild = childrenList.find((c) => c.id === selectedChildId) || childrenList[0] || null;

  useEffect(() => {
    if (!activeChild) return;
    void Promise.all([
      listSetoran({ santriId: activeChild.id, limit: 20 }),
      listNilaiRapor({ santriId: activeChild.id }),
      listTransaksi({ santriId: activeChild.id, limit: 15 }),
    ]).then(([st, nl, tr]) => {
      setSetoran(st.data);
      setNilai(nl);
      setTransaksi(tr.data);
    });
  }, [activeChild]);

  const navItems: SidebarNavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: 'home', active: activeTab === 'dashboard', onClick: () => navigate('/wali') },
    { id: 'progress-hafalan', label: 'Progress Hafalan', icon: 'menu_book', active: activeTab === 'progress-hafalan', onClick: () => navigate('/wali/progress-hafalan') },
    { id: 'nilai', label: 'Nilai Akademik', icon: 'grading', active: activeTab === 'nilai', onClick: () => navigate('/wali/nilai') },
    { id: 'pembayaran-wali', label: 'Pembayaran & Riwayat', icon: 'payments', onClick: () => navigate('/wali/pembayaran') },
    { id: 'pengumuman', label: 'Pengumuman', icon: 'campaign', active: activeTab === 'pengumuman', onClick: () => navigate('/wali/pengumuman') },
  ];

  const unpaidInvoice = transaksi.find(
    (t) => t.status === 'Belum Dibayar' || t.status === 'Tunggakan'
  );

  return (
    <AppShell
      profileName={profile?.fullName || 'Wali Santri'}
      profileSubtitle={activeChild ? `Wali dari ${activeChild.nama}` : 'Portal Wali Santri'}
      profileIcon="family_restroom"
      navItems={navItems}
      navLabel="Menu Wali Santri"
      bottomBoxTitle="Kelas Ananda"
      bottomBoxValue={activeChild ? `${activeChild.kelas} • ${activeChild.kamar}` : '-'}
      headerTitle="Portal Wali Santri"
      headerSubtitle="Pantau perkembangan tahfidz, nilai akademik, dan pembayaran SPP putra/putri Anda"
      headerActions={
        childrenList.length > 1 ? (
          <select
            value={selectedChildId}
            onChange={(e) => setSelectedChildId(e.target.value)}
            className="px-3 py-1.5 rounded border border-light-outline-variant text-body-sm"
          >
            {childrenList.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nama} ({c.kelas})
              </option>
            ))}
          </select>
        ) : undefined
      }
    >
      {error && <ErrorBanner message={error} onRetry={() => void loadChildren()} />}

      {loading ? (
        <LoadingState />
      ) : !activeChild ? (
        <EmptyState
          title="Belum ada data santri tertaut"
          description="Minta administrator menautkan akun wali Anda ke data santri (kolom wali_profile_id)."
        />
      ) : (
        <>
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
              <span className="font-label text-label-sm text-light-on-surface-variant">Capaian Hafalan</span>
              <p className="font-headline text-headline-lg text-light-primary-container tabular-nums mt-1">
                {activeChild.hafalanHalaman} Hal ({activeChild.juzSelesai} Juz)
              </p>
            </article>
            <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
              <span className="font-label text-label-sm text-light-on-surface-variant">Kehadiran</span>
              <p className="font-headline text-headline-lg text-success tabular-nums mt-1">
                {activeChild.kehadiranPersen}%
              </p>
            </article>
            <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-2">
              <span className="font-label text-label-sm text-light-on-surface-variant">Tagihan SPP Aktif</span>
              <p className="font-headline text-headline-md tabular-nums">
                {unpaidInvoice ? formatRupiah(unpaidInvoice.nominal) : 'Tidak ada tunggakan'}
              </p>
              <button
                type="button"
                onClick={() => navigate('/wali/pembayaran')}
                className="self-start font-label text-label-sm text-light-primary-container hover:underline"
              >
                Buka Pembayaran →
              </button>
            </article>
          </section>

          {activeTab === 'progress-hafalan' ? (
            <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
              <h2 className="font-headline text-headline-sm mb-3">Riwayat Setoran {activeChild.nama}</h2>
              {setoran.length === 0 ? (
                <EmptyState title="Belum ada setoran" />
              ) : (
                <ul className="divide-y divide-light-outline-variant">
                  {setoran.map((st) => (
                    <li key={st.id} className="py-2.5 flex justify-between gap-2 text-body-sm">
                      <div>
                        <p className="font-title">{st.juzSurah}</p>
                        <p className="text-light-on-surface-variant">{st.jenis} • {st.halaman} hal • {st.tanggal}</p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm self-center">
                        {st.predikat}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ) : activeTab === 'nilai' ? (
            <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
              <h2 className="font-headline text-headline-sm mb-3">Nilai Akademik {activeChild.nama}</h2>
              {nilai.length === 0 ? (
                <EmptyState title="Belum ada nilai akademik" />
              ) : (
                <ul className="divide-y divide-light-outline-variant">
                  {nilai.map((n) => (
                    <li key={n.id} className="py-2.5 flex justify-between gap-2 text-body-sm">
                      <span className="font-title">{n.mapel}</span>
                      <span className="tabular-nums">
                        UTS {n.uts} • UAS {n.uas} • Akhir <strong>{n.akhir} ({n.predikat})</strong>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ) : (
            <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
              <h2 className="font-headline text-headline-sm mb-3">Pengumuman Pesantren</h2>
              {pengumuman.length === 0 ? (
                <EmptyState title="Belum ada pengumuman" />
              ) : (
                <ul className="divide-y divide-light-outline-variant">
                  {pengumuman.map((pg) => (
                    <li key={pg.id} className="py-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-title">{pg.judul}</p>
                        <span className="text-body-sm text-light-on-surface-variant">{pg.tanggal}</span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">{pg.isi}</p>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          )}
        </>
      )}
    </AppShell>
  );
};
