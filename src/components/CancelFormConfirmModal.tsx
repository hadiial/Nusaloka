import React, { useEffect } from 'react';

interface CancelFormConfirmModalProps {
  open: boolean;
  action?: 'cancel' | 'reset';
  mode: 'create' | 'edit';
  entityLabel: string;
  onContinueEditing: () => void;
  onConfirmCancel: () => void;
}

export const CancelFormConfirmModal: React.FC<CancelFormConfirmModalProps> = ({
  open,
  action = 'cancel',
  mode,
  entityLabel,
  onContinueEditing,
  onConfirmCancel,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onContinueEditing();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onContinueEditing]);

  if (!open) return null;

  const isEdit = mode === 'edit';
  const isReset = action === 'reset';

  const title = isReset
    ? 'Reset Formulir?'
    : isEdit
      ? 'Batalkan Perubahan?'
      : 'Batalkan Penambahan Data?';

  const confirmLabel = isReset ? 'Ya, Reset' : 'Ya, Batalkan';

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-light-scrim/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-form-confirm-title"
      onClick={onContinueEditing}
    >
      <div
        className="bg-light-surface-container-lowest w-full max-w-md rounded-xl border border-light-outline-variant p-6 space-y-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-warning-container text-on-warning-container flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[21px]">
              {isReset ? 'restart_alt' : 'warning'}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <h3
              id="cancel-form-confirm-title"
              className="text-title-lg font-bold text-light-on-surface"
            >
              {title}
            </h3>
            <p className="text-body-md text-light-on-surface-variant mt-1">
              {isReset ? (
                <>
                  Apakah Anda yakin ingin mereset formulir <strong>{entityLabel}</strong>? Semua
                  perubahan yang belum disimpan akan dikembalikan ke kondisi awal.
                </>
              ) : (
                <>
                  Apakah Anda yakin ingin membatalkan proses {isEdit ? 'edit' : 'tambah'}{' '}
                  <strong>{entityLabel}</strong>? Data yang belum disimpan akan hilang.
                </>
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onContinueEditing}
            className="px-4 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-label-lg font-semibold text-light-on-surface transition-colors"
          >
            Lanjutkan Mengedit
          </button>
          <button
            type="button"
            onClick={onConfirmCancel}
            className="px-4 py-2 rounded-md bg-error hover:bg-error/90 text-on-error text-label-lg font-semibold transition-colors"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
