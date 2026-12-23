import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_IZIN,
  INITIAL_JADWAL,
  INITIAL_NILAI,
  INITIAL_NOTIFICATIONS,
  INITIAL_PEGAWAI,
  INITIAL_PENGUMUMAN,
  INITIAL_PPDB,
  INITIAL_PRESENSI,
  INITIAL_SANTRI,
  INITIAL_SETORAN,
  INITIAL_TRANSAKSI,
} from '../data/initialData';
import {
  IzinKeluarRecord,
  JadwalPelajaranRecord,
  NilaiRaporRecord,
  NotificationItem,
  PegawaiRecord,
  PengumumanRecord,
  PpdbApplicantRecord,
  PresensiKelasRecord,
  SantriRecord,
  ScreenId,
  SetoranRecord,
  TransaksiSppRecord,
  UserRole,
} from '../types';
import { downloadJsonFile } from '../utils/exportLocal';

interface ToastMessage {
  id: number;
  text: string;
  tone?: 'success' | 'info' | 'warning';
}

interface SiapContextValue {
  role: UserRole;
  screen: ScreenId;
  subTab: string;
  academicYear: string;
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
  setAcademicYear: (yr: string) => void;
  loginAs: (role: UserRole) => void;
  navigate: (screen: ScreenId, subTab?: string) => void;
  setSubTab: (tab: string) => void;
  logout: () => void;

  // Domain Data & Mutations
  santriList: SantriRecord[];
  addSantri: (item: Omit<SantriRecord, 'id'>) => void;
  setoranList: SetoranRecord[];
  addSetoran: (item: Omit<SetoranRecord, 'id'>) => void;
  izinList: IzinKeluarRecord[];
  addIzin: (item: Omit<IzinKeluarRecord, 'id'>) => void;
  updateIzinStatus: (id: string, status: IzinKeluarRecord['status']) => void;
  transaksiList: TransaksiSppRecord[];
  addTransaksi: (item: Omit<TransaksiSppRecord, 'id'>) => void;
  updateTransaksiStatus: (
    id: string,
    status: TransaksiSppRecord['status'],
    meta?: { tanggalTransfer?: string; catatan?: string }
  ) => void;
  ppdbList: PpdbApplicantRecord[];
  addPpdbApplicant: (item: Omit<PpdbApplicantRecord, 'id' | 'noPendaftaran'>) => string;
  updatePpdbStatus: (id: string, status: PpdbApplicantRecord['status']) => void;
  pengumumanList: PengumumanRecord[];
  addPengumuman: (item: Omit<PengumumanRecord, 'id'>) => void;
  jadwalList: JadwalPelajaranRecord[];
  presensiList: PresensiKelasRecord[];
  updatePresensiStatus: (id: string, status: PresensiKelasRecord['status']) => void;
  nilaiList: NilaiRaporRecord[];
  updateNilai: (id: string, uts: number, uas: number) => void;
  pegawaiList: PegawaiRecord[];
  notifications: NotificationItem[];
  markAllNotificationsRead: () => void;
  toast: ToastMessage | null;
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: () => void;
  exportBackupJson: () => void;
  importBackupJson: (rawJson: string) => void;
}

const ROLE_HOME: Record<UserRole, ScreenId> = {
  administrator: 'admin-dashboard',
  guru: 'guru-dashboard',
  santri: 'portal-santri',
  wali: 'portal-wali',
  bendahara: 'modul-keuangan',
  musyrif: 'modul-kesantrian',
};

const STORAGE_KEY = 'siap_padu_misbahunnur_v1';

const SiapContext = createContext<SiapContextValue | null>(null);

export const SiapProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<UserRole>('administrator');
  const [screen, setScreen] = useState<ScreenId>('login');
  const [subTab, setSubTab] = useState<string>('default');
  const [academicYear, setAcademicYear] = useState<string>('2024/2025 Genap');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);

  const [santriList, setSantriList] = useState<SantriRecord[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.santriList)) return parsed.santriList;
      }
    } catch {
      // ignore
    }
    return INITIAL_SANTRI;
  });

  const [setoranList, setSetoranList] = useState<SetoranRecord[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.setoranList)) return parsed.setoranList;
      }
    } catch {
      // ignore
    }
    return INITIAL_SETORAN;
  });

  const [izinList, setIzinList] = useState<IzinKeluarRecord[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.izinList)) return parsed.izinList;
      }
    } catch {
      // ignore
    }
    return INITIAL_IZIN;
  });

  const [transaksiList, setTransaksiList] = useState<TransaksiSppRecord[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.transaksiList)) return parsed.transaksiList;
      }
    } catch {
      // ignore
    }
    return INITIAL_TRANSAKSI;
  });

  const [ppdbList, setPpdbList] = useState<PpdbApplicantRecord[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.ppdbList)) return parsed.ppdbList;
      }
    } catch {
      // ignore
    }
    return INITIAL_PPDB;
  });

  const [pengumumanList, setPengumumanList] = useState<PengumumanRecord[]>(INITIAL_PENGUMUMAN);
  const [jadwalList] = useState<JadwalPelajaranRecord[]>(INITIAL_JADWAL);
  const [presensiList, setPresensiList] = useState<PresensiKelasRecord[]>(INITIAL_PRESENSI);
  const [nilaiList, setNilaiList] = useState<NilaiRaporRecord[]>(INITIAL_NILAI);
  const [pegawaiList] = useState<PegawaiRecord[]>(INITIAL_PEGAWAI);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ santriList, setoranList, izinList, transaksiList, ppdbList })
      );
    } catch {
      // ignore storage errors
    }
  }, [santriList, setoranList, izinList, transaksiList, ppdbList]);

  const showToast = (text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = Date.now();
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 3600);
  };

  const dismissToast = () => setToast(null);

  const loginAs = (selectedRole: UserRole) => {
    setRole(selectedRole);
    setSubTab('default');
    setScreen(ROLE_HOME[selectedRole]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigate = (target: ScreenId, nextSubTab = 'default') => {
    setScreen(target);
    setSubTab(nextSubTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const logout = () => {
    setScreen('login');
    setSubTab('default');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addSantri = (item: Omit<SantriRecord, 'id'>) => {
    setSantriList((prev) => [{ ...item, id: `s-${Date.now()}` }, ...prev]);
    showToast(`Data santri ${item.nama} berhasil ditambahkan.`);
  };

  const addSetoran = (item: Omit<SetoranRecord, 'id'>) => {
    setSetoranList((prev) => [{ ...item, id: `st-${Date.now()}` }, ...prev]);
    setSantriList((prev) =>
      prev.map((s) =>
        s.nama === item.santriNama
          ? { ...s, hafalanHalaman: s.hafalanHalaman + item.halaman }
          : s
      )
    );
    showToast(`Setoran ${item.santriNama} (${item.juzSurah}) berhasil disimpan.`);
  };

  const addIzin = (item: Omit<IzinKeluarRecord, 'id'>) => {
    setIzinList((prev) => [{ ...item, id: `iz-${Date.now()}` }, ...prev]);
    showToast(`Izin keluar untuk ${item.santriNama} berhasil dicatat.`);
  };

  const updateIzinStatus = (id: string, status: IzinKeluarRecord['status']) => {
    setIzinList((prev) => prev.map((iz) => (iz.id === id ? { ...iz, status } : iz)));
    showToast(`Status perizinan diperbarui menjadi "${status}".`, 'info');
  };

  const addTransaksi = (item: Omit<TransaksiSppRecord, 'id'>) => {
    setTransaksiList((prev) => [{ ...item, id: `tr-${Date.now()}` }, ...prev]);
    showToast(`Tagihan ${item.noInvoice} untuk ${item.santriNama} berhasil dibuat.`);
  };

  const updateTransaksiStatus = (
    id: string,
    status: TransaksiSppRecord['status'],
    meta?: { tanggalTransfer?: string; catatan?: string }
  ) => {
    setTransaksiList((prev) =>
      prev.map((tr) => (tr.id === id ? { ...tr, status, ...meta } : tr))
    );
    showToast(`Status tagihan diperbarui menjadi "${status}".`);
  };

  const addPpdbApplicant = (item: Omit<PpdbApplicantRecord, 'id' | 'noPendaftaran'>) => {
    const nextNum = 142 + ppdbList.length;
    const noPendaftaran = `PPDB-2025-0${nextNum}`;
    setPpdbList((prev) => [
      { ...item, id: `p-${Date.now()}`, noPendaftaran },
      ...prev,
    ]);
    showToast(`Pendaftaran berhasil! Nomor registrasi Anda: ${noPendaftaran}`);
    return noPendaftaran;
  };

  const updatePpdbStatus = (id: string, status: PpdbApplicantRecord['status']) => {
    setPpdbList((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
    showToast(`Status pendaftar diperbarui menjadi "${status}".`, 'info');
  };

  const addPengumuman = (item: Omit<PengumumanRecord, 'id'>) => {
    setPengumumanList((prev) => [{ ...item, id: `pg-${Date.now()}` }, ...prev]);
    showToast('Pengumuman baru berhasil diterbitkan.');
  };

  const updatePresensiStatus = (id: string, status: PresensiKelasRecord['status']) => {
    setPresensiList((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
  };

  const updateNilai = (id: string, uts: number, uas: number) => {
    const akhir = Math.round((uts + uas) / 2);
    const predikat = akhir >= 90 ? 'A' : akhir >= 84 ? 'A-' : akhir >= 78 ? 'B+' : 'B';
    setNilaiList((prev) =>
      prev.map((n) => (n.id === id ? { ...n, uts, uas, akhir, predikat } : n))
    );
    showToast('Nilai santri berhasil diperbarui.');
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('Semua notifikasi ditandai sudah dibaca.', 'info');
  };

  const exportBackupJson = () => {
    const payload = {
      app: 'SIAP-Padu Misbahunnur',
      exportedAt: new Date().toISOString(),
      academicYear,
      santriList,
      setoranList,
      izinList,
      transaksiList,
      ppdbList,
      pengumumanList,
      presensiList,
      nilaiList,
    };
    const dateTag = new Date().toISOString().slice(0, 10);
    downloadJsonFile(`SIAP-Padu_Backup_${dateTag}.json`, payload);
    showToast('Backup data lokal (.json) berhasil diekspor.');
  };

  const importBackupJson = (rawJson: string) => {
    try {
      const parsed = JSON.parse(rawJson);
      if (
        !parsed ||
        typeof parsed !== 'object' ||
        (!Array.isArray(parsed.santriList) &&
          !Array.isArray(parsed.transaksiList) &&
          !Array.isArray(parsed.ppdbList))
      ) {
        showToast('Format file backup JSON tidak valid.', 'warning');
        return;
      }
      if (Array.isArray(parsed.santriList)) setSantriList(parsed.santriList);
      if (Array.isArray(parsed.setoranList)) setSetoranList(parsed.setoranList);
      if (Array.isArray(parsed.izinList)) setIzinList(parsed.izinList);
      if (Array.isArray(parsed.transaksiList)) setTransaksiList(parsed.transaksiList);
      if (Array.isArray(parsed.ppdbList)) setPpdbList(parsed.ppdbList);
      if (Array.isArray(parsed.pengumumanList)) setPengumumanList(parsed.pengumumanList);
      if (Array.isArray(parsed.presensiList)) setPresensiList(parsed.presensiList);
      if (Array.isArray(parsed.nilaiList)) setNilaiList(parsed.nilaiList);
      if (typeof parsed.academicYear === 'string') setAcademicYear(parsed.academicYear);
      showToast('Data dari file backup lokal berhasil dipulihkan.');
    } catch {
      showToast('Gagal membaca file JSON. Pastikan format file valid.', 'warning');
    }
  };

  return (
    <SiapContext.Provider
      value={{
        role,
        screen,
        subTab,
        academicYear,
        sidebarOpen,
        setSidebarOpen,
        setAcademicYear,
        loginAs,
        navigate,
        setSubTab,
        logout,
        santriList,
        addSantri,
        setoranList,
        addSetoran,
        izinList,
        addIzin,
        updateIzinStatus,
        transaksiList,
        addTransaksi,
        updateTransaksiStatus,
        ppdbList,
        addPpdbApplicant,
        updatePpdbStatus,
        pengumumanList,
        addPengumuman,
        jadwalList,
        presensiList,
        updatePresensiStatus,
        nilaiList,
        updateNilai,
        pegawaiList,
        notifications,
        markAllNotificationsRead,
        toast,
        showToast,
        dismissToast,
        exportBackupJson,
        importBackupJson,
      }}
    >
      {children}
    </SiapContext.Provider>
  );
};

export function useSiap(): SiapContextValue {
  const ctx = useContext(SiapContext);
  if (!ctx) {
    throw new Error('useSiap must be used within SiapProvider');
  }
  return ctx;
}
