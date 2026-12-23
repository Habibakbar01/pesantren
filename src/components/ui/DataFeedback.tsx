import React from 'react';
import { PaginationMeta } from '../../types';

export const LoadingState: React.FC<{ label?: string }> = ({ label = 'Memuat data dari database...' }) => (
  <div className="py-10 flex flex-col items-center justify-center gap-2 text-light-on-surface-variant">
    <div className="w-6 h-6 rounded-full border-2 border-light-primary-container border-t-transparent animate-spin" />
    <p className="font-body text-body-sm">{label}</p>
  </div>
);

export const ErrorBanner: React.FC<{ message: string; onRetry?: () => void }> = ({
  message,
  onRetry,
}) => (
  <div
    role="alert"
    className="rounded-md border border-danger/30 bg-danger-container/50 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-on-danger-container"
  >
    <div className="flex items-center gap-2 min-w-0">
      <span className="material-symbols-outlined text-[20px] shrink-0">error</span>
      <p className="font-body text-body-sm break-words">{message}</p>
    </div>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="px-3 py-1 rounded bg-light-surface border border-danger/30 font-label text-label-sm hover:bg-light-surface-container-low shrink-0"
      >
        Coba Lagi
      </button>
    )}
  </div>
);

export const EmptyState: React.FC<{ title?: string; description?: string; icon?: string }> = ({
  title = 'Belum ada data',
  description = 'Tambahkan data baru atau ubah filter pencarian Anda.',
  icon = 'inbox',
}) => (
  <div className="py-10 flex flex-col items-center justify-center gap-1.5 text-center text-light-on-surface-variant">
    <span className="material-symbols-outlined text-[32px] opacity-60">{icon}</span>
    <p className="font-title text-title-md text-light-on-surface">{title}</p>
    <p className="font-body text-body-sm max-w-md">{description}</p>
  </div>
);

export const ConfigBanner: React.FC = () => (
  <div className="rounded-md border border-warning/40 bg-warning-container px-4 py-3 text-on-warning-container flex items-start gap-2.5">
    <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5">warning</span>
    <div className="font-body text-body-sm">
      <p className="font-title text-title-sm">Supabase Belum Dikonfigurasi</p>
      <p>
        Salin <code>.env.example</code> menjadi <code>.env.local</code>, lalu isi{' '}
        <code>VITE_SUPABASE_URL</code>, <code>VITE_SUPABASE_ANON_KEY</code>, dan{' '}
        <code>SUPABASE_SERVICE_ROLE_KEY</code> untuk mengaktifkan autentikasi dan database nyata.
      </p>
    </div>
  </div>
);

export const PaginationBar: React.FC<{
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
}> = ({ pagination, onPageChange }) => {
  const { page, limit, total, totalPages } = pagination;
  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(total, page * limit);

  return (
    <div className="pt-3 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-2 text-body-sm text-light-on-surface-variant">
      <span className="tabular-nums">
        Menampilkan {start}–{end} dari {total} data
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="px-3 py-1 rounded border border-light-outline-variant font-label text-label-sm disabled:opacity-40 hover:bg-light-surface-container-low"
        >
          Sebelumnya
        </button>
        <span className="font-label text-label-sm tabular-nums text-light-on-surface">
          Hal {page} / {totalPages}
        </span>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="px-3 py-1 rounded border border-light-outline-variant font-label text-label-sm disabled:opacity-40 hover:bg-light-surface-container-low"
        >
          Berikutnya
        </button>
      </div>
    </div>
  );
};
