import React from 'react';
import { ToastBanner } from './components/ToastBanner';
import { SiapProvider, useSiap } from './context/SiapContext';
import { AdminDashboardScreen } from './screens/AdminDashboardScreen';
import {
  ModulKomunikasiScreen,
  ModulSdmScreen,
  PengaturanSistemScreen,
} from './screens/AdminSubModulesScreen';
import { AnalitikDashboardScreen } from './screens/AnalitikDashboardScreen';
import { DashboardTahfidzScreen } from './screens/DashboardTahfidzScreen';
import { GuruDashboardScreen } from './screens/GuruDashboardScreen';
import { LoginScreen } from './screens/LoginScreen';
import { MasterDataScreen } from './screens/MasterDataScreen';
import { ModulAkademikScreen } from './screens/ModulAkademikScreen';
import { ModulKesantrianScreen } from './screens/ModulKesantrianScreen';
import { ModulKeuanganScreen } from './screens/ModulKeuanganScreen';
import { ModulPpdbScreen } from './screens/ModulPpdbScreen';
import { PembayaranWaliScreen } from './screens/PembayaranWaliScreen';
import { PortalSantriScreen } from './screens/PortalSantriScreen';
import { PortalWaliScreen } from './screens/PortalWaliScreen';
import { PpdbOnlineScreen } from './screens/PpdbOnlineScreen';
import { PusatLaporanScreen } from './screens/PusatLaporanScreen';

const ScreenRouter: React.FC = () => {
  const { screen } = useSiap();

  switch (screen) {
    case 'login':
      return <LoginScreen />;
    case 'ppdb-online':
      return <PpdbOnlineScreen />;
    case 'admin-dashboard':
      return <AdminDashboardScreen />;
    case 'admin-analitik':
      return <AnalitikDashboardScreen />;
    case 'master-data':
      return <MasterDataScreen />;
    case 'modul-akademik':
      return <ModulAkademikScreen />;
    case 'modul-tahfidz':
      return <DashboardTahfidzScreen />;
    case 'modul-kesantrian':
      return <ModulKesantrianScreen />;
    case 'modul-keuangan':
      return <ModulKeuanganScreen />;
    case 'modul-ppdb':
      return <ModulPpdbScreen />;
    case 'pusat-laporan':
      return <PusatLaporanScreen />;
    case 'modul-sdm':
      return <ModulSdmScreen />;
    case 'modul-komunikasi':
      return <ModulKomunikasiScreen />;
    case 'pengaturan-sistem':
      return <PengaturanSistemScreen />;
    case 'guru-dashboard':
      return <GuruDashboardScreen />;
    case 'portal-santri':
      return <PortalSantriScreen />;
    case 'portal-wali':
      return <PortalWaliScreen />;
    case 'pembayaran-wali':
      return <PembayaranWaliScreen />;
    default:
      return <LoginScreen />;
  }
};

export default function App() {
  return (
    <SiapProvider>
      <ScreenRouter />
      <ToastBanner />
    </SiapProvider>
  );
}
