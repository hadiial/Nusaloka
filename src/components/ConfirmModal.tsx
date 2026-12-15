import React, { useEffect, useId } from 'react';

export type ConfirmModalVariant = 'danger' | 'primary' | 'warning';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: React.ReactNode;
  children?: React.ReactNode;
  icon?: string;
  iconTone?: ConfirmModalVariant;
  confirmLabel: string;
  loadingLabel?: string;
  cancelLabel?: string;
  variant?: ConfirmModalVariant;
  confirmIcon?: string;
  loading?: boolean;
  zIndexClass?: string;
  backdropBlur?: boolean;
  closeOnBackdropClick?: boolean;
  actionsClassName?: string;
  onCancel: () => void;
  onDismiss?: () => void;
  onConfirm: () => void;
}

const ICON_TONE_CLASS: Record<ConfirmModalVariant, string> = {
  danger: 'bg-error-container text-on-error-container',
  warning: 'bg-warning-container text-on-warning-container',
  primary: 'bg-light-primary-container text-light-on-primary-container',
};

const CONFIRM_BUTTON_CLASS: Record<ConfirmModalVariant, string> = {
  danger: 'bg-error hover:bg-error/90 text-on-error',
  primary: 'bg-light-primary hover:bg-light-on-primary-container text-light-on-primary',
  warning: 'bg-warning hover:bg-warning/90 text-on-warning',
};

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title,
  description,
  children,
  icon,
  iconTone = 'warning',
  confirmLabel,
  loadingLabel,
  cancelLabel = 'Batal',
  variant = 'danger',
  confirmIcon,
  loading = false,
  zIndexClass = 'z-50',
  backdropBlur = false,
  closeOnBackdropClick = true,
  actionsClassName = 'flex justify-end gap-3',
  onCancel,
  onDismiss,
  onConfirm,
}) => {
  const titleId = useId();
  const handleDismiss = onDismiss ?? onCancel;

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) {
        handleDismiss();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, loading, handleDismiss]);

  if (!open) return null;

  return (
    <div
      className={`fixed inset-0 ${zIndexClass} flex items-center justify-center bg-light-scrim/60 ${
        backdropBlur ? 'backdrop-blur-xs ' : ''
      }p-4`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={() => {
        if (closeOnBackdropClick && !loading) {
          handleDismiss();
        }
      }}
    >
      <div
        className="bg-light-surface-container-lowest w-full max-w-md rounded-xl border border-light-outline-variant p-6 space-y-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {icon ? (
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-full ${ICON_TONE_CLASS[iconTone]} flex items-center justify-center shrink-0`}
            >
              <span className="material-symbols-outlined text-[21px]">{icon}</span>
            </div>
            <div className="min-w-0 flex-1">
              <h3 id={titleId} className="text-title-lg font-bold text-light-on-surface">
                {title}
              </h3>
              <p className="text-body-md text-light-on-surface-variant mt-1">{description}</p>
            </div>
          </div>
        ) : (
          <>
            <h3 id={titleId} className="text-title-lg font-bold text-light-on-surface">
              {title}
            </h3>
            <p className="text-body-md text-light-on-surface-variant">{description}</p>
          </>
        )}

        {children}

        <div className={actionsClassName}>
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="px-4 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-label-lg font-semibold text-light-on-surface transition-colors disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`px-4 py-2 rounded-md ${CONFIRM_BUTTON_CLASS[variant]} text-label-lg font-semibold transition-colors inline-flex items-center justify-center gap-1.5 disabled:opacity-50`}
          >
            {confirmIcon && (
              <span className="material-symbols-outlined text-[18px]">{confirmIcon}</span>
            )}
            <span>{loading && loadingLabel ? loadingLabel : confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
