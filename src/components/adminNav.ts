import { SidebarNavItem } from './AppShell';

export function getAdminNavItems(
  activePath: string,
  navigate: (to: string) => void
): SidebarNavItem[] {
  return [
    {
      id: 'admin',
      label: 'Dashboard',
      icon: 'home',
      active: activePath === '/admin',
      onClick: () => navigate('/admin'),
    },
    {
      id: 'master-data',
      label: 'Master Data',
      icon: 'database',
      active: activePath.startsWith('/admin/master-data'),
      hasChevron: true,
      onClick: () => navigate('/admin/master-data'),
    },
    {
      id: 'akademik',
      label: 'Akademik',
      icon: 'school',
      active: activePath.startsWith('/akademik'),
      hasChevron: true,
      onClick: () => navigate('/akademik'),
    },
    {
      id: 'tahfidz',
      label: 'Tahfidz',
      icon: 'menu_book',
      active: activePath.startsWith('/tahfidz'),
      hasChevron: true,
      onClick: () => navigate('/tahfidz'),
    },
    {
      id: 'kesantrian',
      label: 'Kesantrian',
      icon: 'verified_user',
      active: activePath.startsWith('/kesantrian'),
      hasChevron: true,
      onClick: () => navigate('/kesantrian'),
    },
    {
      id: 'keuangan',
      label: 'Keuangan',
      icon: 'payments',
      active: activePath.startsWith('/keuangan'),
      hasChevron: true,
      onClick: () => navigate('/keuangan'),
    },
    {
      id: 'ppdb',
      label: 'PPDB Online',
      icon: 'how_to_reg',
      active: activePath.startsWith('/ppdb'),
      hasChevron: true,
      onClick: () => navigate('/ppdb'),
    },
    {
      id: 'sdm',
      label: 'SDM',
      icon: 'badge',
      active: activePath.startsWith('/sdm'),
      hasChevron: true,
      onClick: () => navigate('/sdm'),
    },
    {
      id: 'komunikasi',
      label: 'Komunikasi',
      icon: 'forum',
      active: activePath.startsWith('/komunikasi'),
      hasChevron: true,
      onClick: () => navigate('/komunikasi'),
    },
    {
      id: 'laporan',
      label: 'Laporan',
      icon: 'assessment',
      active: activePath.startsWith('/laporan') || activePath.startsWith('/admin/analitik'),
      hasChevron: true,
      onClick: () => navigate('/laporan'),
    },
    {
      id: 'pengaturan',
      label: 'Pengaturan Sistem',
      icon: 'settings',
      active: activePath.startsWith('/pengaturan'),
      hasChevron: true,
      onClick: () => navigate('/pengaturan'),
    },
  ];
}
