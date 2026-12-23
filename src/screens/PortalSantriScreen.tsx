import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AppShell, SidebarNavItem } from '../components/AppShell';
import { EmptyState, ErrorBanner, LoadingState } from '../components/ui/DataFeedback';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage, formatRupiah } from '../lib/constants';
import {
  listJadwal,
  listMySantri,
  listNilaiRapor,
  listPengumuman,
  listSetoran,
  listTransaksi,
} from '../services/pesantrenService';
import {
  JadwalPelajaranRecord,
  NilaiRaporRecord,
  PengumumanRecord,
  SantriRecord,
  SetoranRecord,
  TransaksiSppRecord,
} from '../types';

export const PortalSantriScreen: React.FC = () => {
  const navigate = useNavigate();
  const { tab } = useParams<{ tab?: string }>();
  const { profile } = useAuth();

  const activeTab =
    tab === 'jadwal' || tab === 'hafalan' || tab === 'nilai' || tab === 'tagihan' || tab === 'profil'
      ? tab
      : 'dashboard';

  const [santri, setSantri] = useState<SantriRecord | null>(null);
  const [setoran, setSetoran] = useState<SetoranRecord[]>([]);
  const [nilai, setNilai] = useState<NilaiRaporRecord[]>([]);
  const [jadwal, setJadwal] = useState<JadwalPelajaranRecord[]>([]);
  const [transaksi, setTransaksi] = useState<TransaksiSppRecord[]>([]);
  const [pengumuman, setPengumuman] = useState<PengumumanRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const mySantriList = await listMySantri();
      const target =
        mySantriList.find((s) => s.profileId === profile?.id) || mySantriList[0] || null;
      setSantri(target);

      const pg = await listPengumuman();
      setPengumuman(pg);

      if (target) {
        const [st, nl, jd, tr] = await Promise.all([
          listSetoran({ santriId: target.id, limit: 30 }),
          listNilaiRapor({ santriId: target.id }),
          listJadwal(target.kelas),
          listTransaksi({ santriId: target.id, limit: 20 }),
        ]);
        setSetoran(st.data);
        setNilai(nl);
        setJadwal(jd);
        setTransaksi(tr.data);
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
    { id: 'dashboard', label: 'Dashboard', icon: 'home', active: activeTab === 'dashboard', onClick: () => navigate('/santri') },
    { id: 'jadwal', label: 'Jadwal Pelajaran', icon: 'calendar_month', active: activeTab === 'jadwal', onClick: () => navigate('/santri/jadwal') },
    { id: 'hafalan', label: 'Hafalan & Setoran', icon: 'menu_book', active: activeTab === 'hafalan', onClick: () => navigate('/santri/hafalan') },
    { id: 'nilai', label: 'Nilai & Rapor', icon: 'grading', active: activeTab === 'nilai', onClick: () => navigate('/santri/nilai') },
    { id: 'tagihan', label: 'Tagihan SPP', icon: 'receipt_long', active: activeTab === 'tagihan', onClick: () => navigate('/santri/tagihan') },
    { id: 'profil', label: 'Profil Santri', icon: 'account_circle', active: activeTab === 'profil', onClick: () => navigate('/santri/profil') },
  ];

  return (
    <AppShell
      profileName={santri?.nama || profile?.fullName || 'Santri'}
      profileSubtitle={santri ? `NIS ${santri.nis} • ${santri.kelas}` : 'Portal Santri'}
      profileIcon="person"
      navItems={navItems}
      navLabel="Menu Santri"
      bottomBoxTitle="Kamar Asrama"
      bottomBoxValue={santri?.kamar || '-'}
      headerTitle="Portal Santri"
      headerSubtitle="Pantau jadwal pelajaran, capaian hafalan tahfidz, nilai rapor, dan status SPP Anda"
    >
      {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

      {loading ? (
        <LoadingState />
      ) : !santri ? (
        <EmptyState
          title="Profil santri belum ditautkan"
          description="Minta administrator menautkan akun login Anda ke data santri di database (kolom profile_id)."
        />
      ) : (
        <>
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
              <span className="font-label text-label-sm text-light-on-surface-variant">Hafalan Saat Ini</span>
              <p className="font-headline text-headline-lg text-light-primary-container tabular-nums mt-1">
                {santri.hafalanHalaman} Hal
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {santri.juzSelesai} / {santri.targetJuz} Juz selesai
              </p>
            </article>
            <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
              <span className="font-label text-label-sm text-light-on-surface-variant">Nilai Tahfidz</span>
              <p className="font-headline text-headline-lg text-success tabular-nums mt-1">
                {santri.nilaiTahfidz}
              </p>
            </article>
            <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
              <span className="font-label text-label-sm text-light-on-surface-variant">Kehadiran</span>
              <p className="font-headline text-headline-lg tabular-nums mt-1">
                {santri.kehadiranPersen}%
              </p>
            </article>
            <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
              <span className="font-label text-label-sm text-light-on-surface-variant">Status SPP</span>
              <p className="font-headline text-headline-md mt-2">
                <span
                  className={`px-3 py-1 rounded-full font-label text-label-sm ${
                    santri.statusSpp === 'Lunas'
                      ? 'bg-success-container text-on-success-container'
                      : 'bg-warning-container text-on-warning-container'
                  }`}
                >
                  {santri.statusSpp}
                </span>
              </p>
            </article>
          </section>

          {activeTab === 'jadwal' ? (
            <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
              <h2 className="font-headline text-headline-sm mb-3">Jadwal Kelas {santri.kelas}</h2>
              {jadwal.length === 0 ? (
                <EmptyState title="Belum ada jadwal pelajaran" />
              ) : (
                <ul className="divide-y divide-light-outline-variant">
                  {jadwal.map((j) => (
                    <li key={j.id} className="py-2.5 flex flex-wrap justify-between gap-2 text-body-sm">
                      <div>
                        <p className="font-title">{j.mapel}</p>
                        <p className="text-light-on-surface-variant">{j.pengajar} • {j.ruang}</p>
                      </div>
                      <span className="font-mono tabular-nums">{j.hari}, {j.jam}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ) : activeTab === 'hafalan' ? (
            <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
              <h2 className="font-headline text-headline-sm mb-3">Riwayat Setoran Hafalan</h2>
              {setoran.length === 0 ? (
                <EmptyState title="Belum ada setoran tercatat" />
              ) : (
                <ul className="divide-y divide-light-outline-variant">
                  {setoran.map((st) => (
                    <li key={st.id} className="py-2.5 flex flex-wrap justify-between gap-2 text-body-sm">
                      <div>
                        <p className="font-title">{st.juzSurah}</p>
                        <p className="text-light-on-surface-variant">{st.jenis} • {st.halaman} hal • {st.ustadz} • {st.tanggal}</p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                        {st.predikat}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ) : activeTab === 'nilai' ? (
            <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
              <h2 className="font-headline text-headline-sm mb-3">Nilai &amp; Rapor</h2>
              {nilai.length === 0 ? (
                <EmptyState title="Belum ada nilai rapor" />
              ) : (
                <table className="w-full text-left border-collapse text-body-sm">
                  <thead>
                    <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-label-sm">
                      <th className="py-2 pr-4">Mata Pelajaran</th>
                      <th className="py-2 pr-4">UTS</th>
                      <th className="py-2 pr-4">UAS</th>
                      <th className="py-2 pr-4">Akhir</th>
                      <th className="py-2">Predikat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant">
                    {nilai.map((n) => (
                      <tr key={n.id}>
                        <td className="py-2 pr-4 font-title">{n.mapel}</td>
                        <td className="py-2 pr-4 tabular-nums">{n.uts}</td>
                        <td className="py-2 pr-4 tabular-nums">{n.uas}</td>
                        <td className="py-2 pr-4 font-semibold tabular-nums">{n.akhir}</td>
                        <td className="py-2">{n.predikat}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </article>
          ) : activeTab === 'tagihan' ? (
            <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
              <h2 className="font-headline text-headline-sm mb-3">Riwayat Tagihan SPP</h2>
              {transaksi.length === 0 ? (
                <EmptyState title="Belum ada tagihan SPP" />
              ) : (
                <ul className="divide-y divide-light-outline-variant">
                  {transaksi.map((tr) => (
                    <li key={tr.id} className="py-2.5 flex flex-wrap justify-between gap-2 text-body-sm">
                      <div>
                        <p className="font-title">{tr.jenisTagihan} ({tr.noInvoice})</p>
                        <p className="text-light-on-surface-variant">{formatRupiah(tr.nominal)} • {tr.tanggal}</p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-light-primary-soft text-light-on-primary-soft font-label text-label-sm">
                        {tr.status}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ) : activeTab === 'profil' ? (
            <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md max-w-xl grid grid-cols-2 gap-3 text-body-sm">
              <span className="text-light-on-surface-variant">NIS</span><span className="font-mono">{santri.nis}</span>
              <span className="text-light-on-surface-variant">Nama</span><span className="font-title">{santri.nama}</span>
              <span className="text-light-on-surface-variant">Kelas</span><span>{santri.kelas}</span>
              <span className="text-light-on-surface-variant">Program</span><span>{santri.program}</span>
              <span className="text-light-on-surface-variant">Kamar Asrama</span><span>{santri.kamar}</span>
              <span className="text-light-on-surface-variant">Nama Wali</span><span>{santri.wali}</span>
            </article>
          ) : (
            <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
              <h2 className="font-headline text-headline-sm mb-3">Pengumuman Terbaru</h2>
              {pengumuman.length === 0 ? (
                <EmptyState title="Belum ada pengumuman" />
              ) : (
                <ul className="divide-y divide-light-outline-variant">
                  {pengumuman.slice(0, 4).map((pg) => (
                    <li key={pg.id} className="py-2.5">
                      <p className="font-title text-title-md">{pg.judul}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">{pg.isi}</p>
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
