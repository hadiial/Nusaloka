import React from 'react';
import { useApp } from '../context/AppContext';

export const ToastBanner: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((toast) => {
        const tone =
          toast.type === 'success'
            ? 'bg-success-container text-on-success-container border-success/30'
            : toast.type === 'error'
              ? 'bg-error-container text-on-error-container border-error/30'
              : 'bg-light-inverse-surface text-light-inverse-on-surface border-light-outline/30';

        const icon =
          toast.type === 'success'
            ? 'check_circle'
            : toast.type === 'error'
              ? 'error'
              : 'info';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-md border shadow-lg transition-all ${tone}`}
          >
            <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5 filled">
              {icon}
            </span>
            <p className="text-body-md font-medium flex-1">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="opacity-70 hover:opacity-100 p-0.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
              aria-label="Tutup notifikasi"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>
        );
      })}
    </div>
  );
};
