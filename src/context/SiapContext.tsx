import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  getPengaturanSistem,
  listNotifications,
  markAllNotificationsRead as markReadApi,
} from '../services/pesantrenService';
import { NotificationItem, PengaturanSistemRecord } from '../types';
import { useAuth } from './AuthContext';

interface ToastMessage {
  id: number;
  text: string;
  tone?: 'success' | 'info' | 'warning';
}

interface SiapContextValue {
  academicYear: string;
  setAcademicYear: (yr: string) => void;
  settings: PengaturanSistemRecord | null;
  refreshSettings: () => Promise<void>;
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
  notifications: NotificationItem[];
  refreshNotifications: () => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  toast: ToastMessage | null;
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: () => void;
}

const SiapContext = createContext<SiapContextValue | null>(null);

export const SiapProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isConfigured } = useAuth();
  const [academicYear, setAcademicYear] = useState<string>('2024/2025 Genap');
  const [settings, setSettings] = useState<PengaturanSistemRecord | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = Date.now();
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 3800);
  }, []);

  const dismissToast = () => setToast(null);

  const refreshSettings = useCallback(async () => {
    if (!isConfigured || !user) return;
    try {
      const data = await getPengaturanSistem();
      if (data) {
        setSettings(data);
        setAcademicYear(data.tahunAjaranAktif);
      }
    } catch {
      // silent fallback to default label
    }
  }, [isConfigured, user]);

  const refreshNotifications = useCallback(async () => {
    if (!isConfigured || !user) {
      setNotifications([]);
      return;
    }
    try {
      const list = await listNotifications();
      setNotifications(list);
    } catch {
      setNotifications([]);
    }
  }, [isConfigured, user]);

  useEffect(() => {
    void refreshSettings();
    void refreshNotifications();
  }, [refreshSettings, refreshNotifications]);

  const markAllNotificationsRead = async () => {
    const unreadIds = notifications.filter((n) => !n.read).map((n) => n.id);
    if (unreadIds.length === 0) return;
    try {
      await markReadApi(unreadIds);
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      showToast('Semua notifikasi ditandai sudah dibaca.', 'info');
    } catch {
      showToast('Gagal memperbarui notifikasi.', 'warning');
    }
  };

  return (
    <SiapContext.Provider
      value={{
        academicYear,
        setAcademicYear,
        settings,
        refreshSettings,
        sidebarOpen,
        setSidebarOpen,
        notifications,
        refreshNotifications,
        markAllNotificationsRead,
        toast,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </SiapContext.Provider>
  );
};

export function useSiap(): SiapContextValue {
  const ctx = useContext(SiapContext);
  if (!ctx) throw new Error('useSiap must be used within SiapProvider');
  return ctx;
}
