import React from 'react';
import { useSiap } from '../context/SiapContext';

export const ToastBanner: React.FC = () => {
  const { toast, dismissToast } = useSiap();
  if (!toast) return null;

  const toneClasses =
    toast.tone === 'warning'
      ? 'bg-warning-container text-on-warning-container border-warning/30'
      : toast.tone === 'info'
        ? 'bg-info-container text-on-info-container border-info/30'
        : 'bg-light-primary-container text-light-on-primary-container border-light-primary';

  const iconName =
    toast.tone === 'warning' ? 'warning' : toast.tone === 'info' ? 'info' : 'check_circle';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 max-w-md no-print"
    >
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-md border shadow-lg ${toneClasses}`}
      >
        <span className="material-symbols-outlined text-[20px] shrink-0">{iconName}</span>
        <p className="font-body text-body-sm font-medium">{toast.text}</p>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Tutup notifikasi"
          className="ml-2 opacity-80 hover:opacity-100 shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">close</span>
        </button>
      </div>
    </div>
  );
};
