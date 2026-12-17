import React from 'react';
import { ConfirmModal } from './ConfirmModal';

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
  const isEdit = mode === 'edit';
  const isReset = action === 'reset';

  const title = isReset
    ? 'Reset Formulir?'
    : isEdit
      ? 'Batalkan Perubahan?'
      : 'Batalkan Penambahan Data?';

  const description = isReset ? (
    <>
      Apakah Anda yakin ingin mereset formulir <strong>{entityLabel}</strong>? Semua perubahan yang
      belum disimpan akan dikembalikan ke kondisi awal.
    </>
  ) : (
    <>
      Apakah Anda yakin ingin membatalkan proses {isEdit ? 'edit' : 'tambah'}{' '}
      <strong>{entityLabel}</strong>? Data yang belum disimpan akan hilang.
    </>
  );

  return (
    <ConfirmModal
      open={open}
      title={title}
      description={description}
      icon={isReset ? 'restart_alt' : 'warning'}
      iconTone="warning"
      cancelLabel="Lanjutkan Mengedit"
      confirmLabel={isReset ? 'Ya, Reset' : 'Ya, Batalkan'}
      variant="danger"
      zIndexClass="z-[60]"
      backdropBlur
      actionsClassName="flex flex-wrap justify-end gap-3 pt-2"
      onCancel={onContinueEditing}
      onConfirm={onConfirmCancel}
    />
  );
};
