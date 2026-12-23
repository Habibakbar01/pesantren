import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLE_HOME_PATH } from '../lib/constants';
import { UserRole } from '../types';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  allowedRoles,
  children,
}) => {
  const { user, role, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-light-background flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3 text-light-on-surface-variant">
          <div className="w-8 h-8 rounded-full border-3 border-light-primary-container border-t-transparent animate-spin" />
          <p className="font-body text-body-md">Memverifikasi sesi autentikasi...</p>
        </div>
      </div>
    );
  }

  if (!user || !role) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return (
      <Navigate
        to="/unauthorized"
        replace
        state={{ from: location.pathname, homePath: ROLE_HOME_PATH[role] }}
      />
    );
  }

  return <>{children}</>;
};
