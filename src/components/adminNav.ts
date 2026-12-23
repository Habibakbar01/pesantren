import { ScreenId } from '../types';
import { SidebarNavItem } from './AppShell';

export function getAdminNavItems(
  activeScreen: ScreenId,
  navigate: (screen: ScreenId, subTab?: string) => void
): SidebarNavItem[] {
  return [
    {
      id: 'admin-dashboard',
      label: 'Dashboard',
      icon: 'home',
      active: activeScreen === 'admin-dashboard',
      onClick: () => navigate('admin-dashboard'),
    },
    {
      id: 'master-data',
      label: 'Master Data',
      icon: 'database',
      active: activeScreen === 'master-data',
      hasChevron: true,
      onClick: () => navigate('master-data'),
    },
    {
      id: 'modul-akademik',
      label: 'Akademik',
      icon: 'school',
      active: activeScreen === 'modul-akademik',
      hasChevron: true,
      onClick: () => navigate('modul-akademik'),
    },
    {
      id: 'modul-tahfidz',
      label: 'Tahfidz',
      icon: 'menu_book',
      active: activeScreen === 'modul-tahfidz',
      hasChevron: true,
      onClick: () => navigate('modul-tahfidz'),
    },
    {
      id: 'modul-kesantrian',
      label: 'Kesantrian',
      icon: 'verified_user',
      active: activeScreen === 'modul-kesantrian',
      hasChevron: true,
      onClick: () => navigate('modul-kesantrian'),
    },
    {
      id: 'modul-keuangan',
      label: 'Keuangan',
      icon: 'payments',
      active: activeScreen === 'modul-keuangan',
      hasChevron: true,
      onClick: () => navigate('modul-keuangan'),
    },
    {
      id: 'modul-ppdb',
      label: 'PPDB Online',
      icon: 'how_to_reg',
      active: activeScreen === 'modul-ppdb',
      hasChevron: true,
      onClick: () => navigate('modul-ppdb'),
    },
    {
      id: 'modul-sdm',
      label: 'SDM',
      icon: 'badge',
      active: activeScreen === 'modul-sdm',
      hasChevron: true,
      onClick: () => navigate('modul-sdm'),
    },
    {
      id: 'modul-komunikasi',
      label: 'Komunikasi',
      icon: 'forum',
      active: activeScreen === 'modul-komunikasi',
      hasChevron: true,
      onClick: () => navigate('modul-komunikasi'),
    },
    {
      id: 'pusat-laporan',
      label: 'Laporan',
      icon: 'assessment',
      active: activeScreen === 'pusat-laporan' || activeScreen === 'admin-analitik',
      hasChevron: true,
      onClick: () => navigate('pusat-laporan'),
    },
    {
      id: 'pengaturan-sistem',
      label: 'Pengaturan Sistem',
      icon: 'settings',
      active: activeScreen === 'pengaturan-sistem',
      hasChevron: true,
      onClick: () => navigate('pengaturan-sistem'),
    },
  ];
}
