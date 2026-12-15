import React, { useEffect } from 'react';
import { User } from '../types';

interface LogoutConfirmModalProps {
  open: boolean;
  user: User | null;
  loading: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const LogoutConfirmModal: React.FC<LogoutConfirmModalProps> = ({
  open,
  user,
  loading,
  onClose,
  onConfirm,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, loading, onClose]);

  if (!open) return null;

  const roleLabel = user?.role === 'pengelola' ? 'Pengelola' : 'Wisatawan';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-confirm-title"
      onClick={() => {
        if (!loading) onClose();
      }}
    >
      <div
        className="bg-light-surface-container-lowest w-full max-w-md rounded-xl border border-light-outline-variant p-6 space-y-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-error-container text-on-error-container flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[21px]">logout</span>
          </div>
          <div className="min-w-0 flex-1">
            <h3
              id="logout-confirm-title"
              className="text-title-lg font-bold text-light-on-surface"
            >
              Konfirmasi Keluar Akun
            </h3>
            <p className="text-body-md text-light-on-surface-variant mt-1">
              Apakah Anda yakin ingin keluar dari sesi akun Nusaloka saat ini?
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="px-4 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-label-lg font-semibold text-light-on-surface transition-colors disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="px-4 py-2 rounded-md bg-error hover:bg-error/90 text-on-error text-label-lg font-semibold transition-colors inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
            <span>{loading ? 'Keluar...' : 'Ya, Keluar'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
