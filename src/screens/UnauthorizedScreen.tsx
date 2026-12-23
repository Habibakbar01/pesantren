import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { ROLE_HOME_PATH } from '../lib/constants';

export const UnauthorizedScreen: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { role, signOut } = useAuth();

  const state = location.state as { from?: string; homePath?: string } | null;
  const homePath = state?.homePath || (role ? ROLE_HOME_PATH[role] : '/login');

  return (
    <div className="min-h-screen bg-light-background flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-light-surface border border-light-outline-variant rounded-lg p-8 text-center flex flex-col items-center gap-4">
        <BrandLogo className="w-14 h-14 rounded-lg" />
        <span className="px-3 py-1 rounded-full bg-danger-container text-on-danger-container font-label text-label-sm">
          403 • Akses Dibatasi
        </span>
        <h1 className="font-headline text-headline-md text-light-on-surface">
          Tidak Memiliki Izin Akses
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Peran akun Anda (<strong>{role || 'tamu'}</strong>) tidak diizinkan mengakses halaman{' '}
          <code className="font-mono text-mono-sm">{state?.from || 'ini'}</code>.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(homePath, { replace: true })}
            className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary"
          >
            Kembali ke Dashboard
          </button>
          <button
            type="button"
            onClick={async () => {
              await signOut();
              navigate('/login', { replace: true });
            }}
            className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container-low"
          >
            Ganti Akun
          </button>
        </div>
      </div>
    </div>
  );
};
