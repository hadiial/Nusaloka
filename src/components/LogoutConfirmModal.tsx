import React from 'react';
import { User } from '../types';
import { ConfirmModal } from './ConfirmModal';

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
  const roleLabel = user?.role === 'pengelola' ? 'Pengelola' : 'Wisatawan';

  return (
    <ConfirmModal
      open={open}
      title="Konfirmasi Keluar Akun"
      description="Apakah Anda yakin ingin keluar dari sesi akun Nusaloka saat ini?"
      icon="logout"
      iconTone="danger"
      cancelLabel="Batal"
      confirmLabel="Ya, Keluar"
      loadingLabel="Keluar..."
      confirmIcon="logout"
      variant="danger"
      loading={loading}
      backdropBlur
      actionsClassName="flex justify-end gap-3 pt-2"
      onCancel={onClose}
      onConfirm={onConfirm}
    >
    </ConfirmModal>
  );
};
