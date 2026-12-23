import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ToastBanner } from './components/ToastBanner';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SiapProvider } from './context/SiapContext';
import { ROLE_HOME_PATH } from './lib/constants';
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
import { UnauthorizedScreen } from './screens/UnauthorizedScreen';

const RootRedirect: React.FC = () => {
  const { user, role, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-light-background flex items-center justify-center p-6">
        <div className="w-8 h-8 rounded-full border-3 border-light-primary-container border-t-transparent animate-spin" />
      </div>
    );
  }
  if (!user || !role) return <Navigate to="/login" replace />;
  return <Navigate to={ROLE_HOME_PATH[role]} replace />;
};

export default function App() {
  return (
    <AuthProvider>
      <SiapProvider>
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<RootRedirect />} />
            <Route path="/login" element={<LoginScreen />} />
            <Route path="/ppdb-online" element={<PpdbOnlineScreen />} />
            <Route path="/unauthorized" element={<UnauthorizedScreen />} />

            {/* Administrator */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['administrator']}>
                  <AdminDashboardScreen />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/analitik"
              element={
                <ProtectedRoute allowedRoles={['administrator', 'bendahara']}>
                  <AnalitikDashboardScreen />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/master-data"
              element={
                <ProtectedRoute allowedRoles={['administrator']}>
                  <MasterDataScreen />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/master-data/:entity"
              element={
                <ProtectedRoute allowedRoles={['administrator']}>
                  <MasterDataScreen />
                </ProtectedRoute>
              }
            />
            <Route
              path="/sdm"
              element={
                <ProtectedRoute allowedRoles={['administrator']}>
                  <ModulSdmScreen />
                </ProtectedRoute>
              }
            />
            <Route
              path="/pengaturan"
              element={
                <ProtectedRoute allowedRoles={['administrator']}>
                  <PengaturanSistemScreen />
                </ProtectedRoute>
              }
            />
            <Route
              path="/ppdb"
              element={
                <ProtectedRoute allowedRoles={['administrator', 'bendahara']}>
                  <ModulPpdbScreen />
                </ProtectedRoute>
              }
            />
            <Route
              path="/ppdb/:tab"
              element={
                <ProtectedRoute allowedRoles={['administrator', 'bendahara']}>
                  <ModulPpdbScreen />
                </ProtectedRoute>
              }
            />

            {/* Akademik */}
            <Route
              path="/akademik"
              element={
                <ProtectedRoute allowedRoles={['administrator', 'guru']}>
                  <ModulAkademikScreen />
                </ProtectedRoute>
              }
            />
            <Route
              path="/akademik/:tab"
              element={
                <ProtectedRoute allowedRoles={['administrator', 'guru']}>
                  <ModulAkademikScreen />
                </ProtectedRoute>
              }
            />

            {/* Tahfidz */}
            <Route
              path="/tahfidz"
              element={
                <ProtectedRoute allowedRoles={['administrator', 'guru', 'musyrif']}>
                  <DashboardTahfidzScreen />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tahfidz/:tab"
              element={
                <ProtectedRoute allowedRoles={['administrator', 'guru', 'musyrif']}>
                  <DashboardTahfidzScreen />
                </ProtectedRoute>
              }
            />

            {/* Kesantrian */}
            <Route
              path="/kesantrian"
              element={
                <ProtectedRoute allowedRoles={['administrator', 'musyrif', 'guru']}>
                  <ModulKesantrianScreen />
                </ProtectedRoute>
              }
            />
            <Route
              path="/kesantrian/:tab"
              element={
                <ProtectedRoute allowedRoles={['administrator', 'musyrif', 'guru']}>
                  <ModulKesantrianScreen />
                </ProtectedRoute>
              }
            />

            {/* Keuangan */}
            <Route
              path="/keuangan"
              element={
                <ProtectedRoute allowedRoles={['administrator', 'bendahara']}>
                  <ModulKeuanganScreen />
                </ProtectedRoute>
              }
            />
            <Route
              path="/keuangan/:tab"
              element={
                <ProtectedRoute allowedRoles={['administrator', 'bendahara']}>
                  <ModulKeuanganScreen />
                </ProtectedRoute>
              }
            />

            {/* Komunikasi & Laporan */}
            <Route
              path="/komunikasi"
              element={
                <ProtectedRoute allowedRoles={['administrator', 'guru', 'musyrif', 'bendahara']}>
                  <ModulKomunikasiScreen />
                </ProtectedRoute>
              }
            />
            <Route
              path="/laporan"
              element={
                <ProtectedRoute allowedRoles={['administrator', 'bendahara', 'guru', 'musyrif']}>
                  <PusatLaporanScreen />
                </ProtectedRoute>
              }
            />

            {/* Guru */}
            <Route
              path="/guru"
              element={
                <ProtectedRoute allowedRoles={['guru', 'administrator']}>
                  <GuruDashboardScreen />
                </ProtectedRoute>
              }
            />

            {/* Santri */}
            <Route
              path="/santri"
              element={
                <ProtectedRoute allowedRoles={['santri', 'administrator']}>
                  <PortalSantriScreen />
                </ProtectedRoute>
              }
            />
            <Route
              path="/santri/:tab"
              element={
                <ProtectedRoute allowedRoles={['santri', 'administrator']}>
                  <PortalSantriScreen />
                </ProtectedRoute>
              }
            />

            {/* Wali Santri */}
            <Route
              path="/wali"
              element={
                <ProtectedRoute allowedRoles={['wali', 'administrator']}>
                  <PortalWaliScreen />
                </ProtectedRoute>
              }
            />
            <Route
              path="/wali/pembayaran"
              element={
                <ProtectedRoute allowedRoles={['wali', 'administrator']}>
                  <PembayaranWaliScreen />
                </ProtectedRoute>
              }
            />
            <Route
              path="/wali/:tab"
              element={
                <ProtectedRoute allowedRoles={['wali', 'administrator']}>
                  <PortalWaliScreen />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<RootRedirect />} />
          </Routes>
          <ToastBanner />
        </BrowserRouter>
      </SiapProvider>
    </AuthProvider>
  );
}
