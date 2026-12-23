import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSiap } from '../context/SiapContext';
import { BrandLogo } from './BrandLogo';

export interface SidebarNavItem {
  id: string;
  label: string;
  icon: string;
  active?: boolean;
  onClick: () => void;
  hasChevron?: boolean;
}

interface AppShellProps {
  profileName: string;
  profileSubtitle: string;
  profileIcon: string;
  showActiveDot?: boolean;
  navItems: SidebarNavItem[];
  navLabel: string;
  bottomBoxTitle: string;
  bottomBoxValue: string;
  bottomBoxExpandable?: boolean;
  showBackToAdmin?: boolean;
  headerTitle: string;
  headerSubtitle: string;
  headerActions?: React.ReactNode;
  showDateAndNotif?: boolean;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  profileName,
  profileSubtitle,
  profileIcon,
  showActiveDot = false,
  navItems,
  navLabel,
  bottomBoxTitle,
  bottomBoxValue,
  bottomBoxExpandable = false,
  showBackToAdmin = false,
  headerTitle,
  headerSubtitle,
  headerActions,
  showDateAndNotif = false,
  children,
}) => {
  const navigate = useNavigate();
  const { role, profile, signOut } = useAuth();
  const {
    academicYear,
    setAcademicYear,
    sidebarOpen,
    setSidebarOpen,
    notifications,
    markAllNotificationsRead,
  } = useSiap();

  const [notifOpen, setNotifOpen] = useState(false);
  const [yearMenuOpen, setYearMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const displayName = profile?.fullName || profileName;
  const todayFormatted = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const dayTimeFormatted = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
  });

  const handleToggleSidebar = () => {
    if (window.innerWidth < 1024) {
      setMobileMenuOpen((v) => !v);
    } else {
      setSidebarOpen(!sidebarOpen);
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  const sidebarContent = (
    <aside
      id="sidebar"
      className="w-72 shrink-0 bg-light-primary-container text-light-on-primary-container min-h-screen flex flex-col justify-between border-r border-light-primary"
    >
      <div className="flex flex-col">
        {/* Brand Header */}
        <div className="bg-light-surface text-light-on-surface px-gutter-md py-gutter-md flex items-center gap-gutter-sm border-b border-light-outline-variant">
          <BrandLogo className="w-10 h-10 rounded" />
          <div className="min-w-0">
            <p className="font-label text-label-sm text-light-primary-container truncate">
              PESANTREN TAHFIZH AL-QUR'AN
            </p>
            <p className="font-headline text-headline-sm text-light-on-surface truncate">
              MISBAHUNNUR
            </p>
          </div>
        </div>

        {/* Active Profile Card */}
        <div className="px-gutter-md py-gutter-md border-b border-light-primary">
          <div className="flex items-center gap-gutter-sm">
            <div className="w-10 h-10 rounded-full bg-light-surface text-light-primary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]">{profileIcon}</span>
            </div>
            <div className="min-w-0">
              <p className="font-title text-title-md text-light-on-primary-container truncate">
                {displayName}
              </p>
              <div className="flex items-center gap-1.5">
                <span className="font-body text-body-sm opacity-90 truncate">{profileSubtitle}</span>
                {showActiveDot && (
                  <span
                    role="status"
                    aria-label="Aktif"
                    className="inline-block w-2 h-2 rounded-full bg-light-inverse-primary shrink-0"
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav aria-label={navLabel} className="px-gutter-sm py-gutter-md flex flex-col gap-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                item.onClick();
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left flex items-center justify-between px-gutter-md py-2.5 rounded transition-colors duration-state-change whitespace-nowrap ${
                item.active
                  ? 'bg-light-surface text-light-primary-container font-label text-label-lg'
                  : 'text-light-on-primary-container hover:bg-light-primary'
              }`}
            >
              <span className="flex items-center gap-gutter-sm min-w-0">
                <span className="material-symbols-outlined text-[20px] shrink-0">{item.icon}</span>
                <span className="font-label text-label-lg truncate">{item.label}</span>
              </span>
              {item.hasChevron && (
                <span
                  className={`material-symbols-outlined text-[18px] shrink-0 ${
                    item.active ? '' : 'opacity-75'
                  }`}
                >
                  {item.active ? 'expand_more' : 'chevron_right'}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Bottom Academic Year & Logout */}
      <div className="p-gutter-md border-t border-light-primary relative">
        <button
          type="button"
          onClick={() => bottomBoxExpandable && setYearMenuOpen((v) => !v)}
          className={`w-full text-left bg-light-primary rounded-md px-gutter-md py-gutter-sm flex items-center justify-between ${
            bottomBoxExpandable ? 'hover:bg-light-primary/80 cursor-pointer' : 'cursor-default'
          }`}
        >
          <div className="flex items-center gap-gutter-sm min-w-0">
            {bottomBoxExpandable && (
              <span className="material-symbols-outlined text-[18px] shrink-0">calendar_month</span>
            )}
            <div className="min-w-0">
              <p className="font-body text-body-sm opacity-80 truncate">{bottomBoxTitle}</p>
              <p className="font-label text-label-lg tabular-nums truncate">
                {bottomBoxExpandable ? academicYear : bottomBoxValue}
              </p>
            </div>
          </div>
          {bottomBoxExpandable && (
            <span className="material-symbols-outlined text-[18px] shrink-0">expand_more</span>
          )}
        </button>

        {bottomBoxExpandable && yearMenuOpen && (
          <div className="mt-1 bg-light-surface text-light-on-surface rounded-md border border-light-outline-variant shadow-lg py-1 z-20 relative">
            {['2025/2026 Ganjil', '2024/2025 Genap', '2024/2025 Ganjil'].map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => {
                  setAcademicYear(yr);
                  setYearMenuOpen(false);
                }}
                className={`w-full text-left px-3 py-1.5 text-body-sm hover:bg-light-surface-container-low ${
                  academicYear === yr ? 'font-semibold text-light-primary-container' : ''
                }`}
              >
                {yr}
              </button>
            ))}
          </div>
        )}

        {showBackToAdmin && role === 'administrator' && (
          <button
            type="button"
            onClick={() => navigate('/admin')}
            className="mt-2.5 w-full flex items-center gap-2 text-body-sm text-light-on-primary-container opacity-90 hover:opacity-100"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            <span>Dashboard Admin</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => void handleLogout()}
          className="mt-2 w-full flex items-center gap-2 text-body-sm text-light-on-primary-container opacity-90 hover:opacity-100"
        >
          <span className="material-symbols-outlined text-[16px]">logout</span>
          <span>Keluar</span>
        </button>
      </div>
    </aside>
  );

  return (
    <div className="bg-light-background text-light-on-background font-body min-h-screen flex">
      {sidebarOpen && <div className="hidden lg:block">{sidebarContent}</div>}

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative z-10 max-h-screen overflow-y-auto">{sidebarContent}</div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-light-surface border-b border-light-outline-variant px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md min-w-0">
            <button
              type="button"
              onClick={handleToggleSidebar}
              aria-label="Buka atau tutup menu samping"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]">menu</span>
            </button>
            <div className="min-w-0">
              <h1 className="font-headline text-headline-md text-light-primary-container truncate">
                {headerTitle}
              </h1>
              <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                {headerSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-gutter-md flex-wrap">
            {headerActions}

            {showDateAndNotif && (
              <div className="flex items-center gap-gutter-lg">
                <div className="hidden md:flex items-center gap-gutter-sm text-light-on-surface-variant">
                  <span className="material-symbols-outlined text-[18px]">calendar_today</span>
                  <div className="text-right">
                    <p className="font-label text-label-md text-light-on-surface tabular-nums">
                      {todayFormatted}
                    </p>
                    <p className="font-body text-body-sm capitalize">{dayTimeFormatted}</p>
                  </div>
                </div>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setNotifOpen((v) => !v)}
                    aria-label={`Notifikasi: ${unreadCount} belum dibaca`}
                    className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low"
                  >
                    <span className="material-symbols-outlined text-[20px]">notifications</span>
                  </button>
                  {unreadCount > 0 && (
                    <span
                      aria-hidden="true"
                      className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-danger text-light-on-error font-label"
                    >
                      <span className="text-label-sm tabular-nums">{unreadCount}</span>
                    </span>
                  )}

                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-light-surface border border-light-outline-variant rounded-md shadow-lg z-40 overflow-hidden">
                      <div className="px-4 py-3 border-b border-light-outline-variant flex items-center justify-between bg-light-surface-container-low">
                        <span className="font-headline text-headline-sm text-light-on-surface">
                          Notifikasi Terbaru
                        </span>
                        <button
                          type="button"
                          onClick={() => void markAllNotificationsRead()}
                          className="font-label text-label-sm text-light-primary-container hover:underline"
                        >
                          Tandai dibaca
                        </button>
                      </div>
                      <ul className="divide-y divide-light-outline-variant max-h-80 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <li className="px-4 py-6 text-center font-body text-body-sm text-light-on-surface-variant">
                            Belum ada notifikasi baru.
                          </li>
                        ) : (
                          notifications.map((n) => (
                            <li key={n.id}>
                              <button
                                type="button"
                                onClick={() => {
                                  setNotifOpen(false);
                                  if (n.targetPath) navigate(n.targetPath);
                                }}
                                className={`w-full text-left px-4 py-3 hover:bg-light-surface-container-low transition-colors ${
                                  n.read ? 'opacity-70' : 'bg-light-primary-soft/20'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-title text-title-md text-light-on-surface text-[13px]">
                                    {n.title}
                                  </span>
                                  <span className="font-body text-body-sm text-light-outline shrink-0">
                                    {n.time}
                                  </span>
                                </div>
                                <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                                  {n.detail}
                                </p>
                              </button>
                            </li>
                          ))
                        )}
                      </ul>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  title="Keluar dari akun"
                  className="flex items-center gap-gutter-sm pl-gutter-md border-l border-light-outline-variant text-left hover:opacity-80"
                >
                  <div className="w-9 h-9 rounded-full bg-light-primary-soft text-light-on-primary-soft flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[20px]">{profileIcon}</span>
                  </div>
                  <div className="hidden sm:block">
                    <p className="font-label text-label-md text-light-on-surface">{displayName}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {profileSubtitle}
                    </p>
                  </div>
                  <span className="material-symbols-outlined text-[18px] text-light-outline">
                    logout
                  </span>
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-gutter-lg flex flex-col gap-gutter-lg">{children}</main>

        <footer className="bg-light-surface border-t border-light-outline-variant px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm text-light-on-surface-variant">
          <p className="font-body text-body-sm">
            © 2025 Pesantren Tahfizh Al-Qur'an Misbahunnur. All rights reserved.
          </p>
          <p className="font-mono text-mono-sm">SIAP-Padu v2.0.0 • Supabase + Vercel</p>
        </footer>
      </div>
    </div>
  );
};
