import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { getInitials } from '../utils/formatters';

type ProfileTab = 'profil' | 'password';

export const ProfileModal: React.FC = () => {
  const {
    profileModalOpen,
    closeProfileModal,
    currentUser,
    updateProfile,
    updatePassword,
  } = useApp();

  const [tab, setTab] = useState<ProfileTab>('profil');
  const [nama, setNama] = useState('');
  const [kontak, setKontak] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  useEffect(() => {
    if (profileModalOpen && currentUser) {
      setNama(currentUser.nama);
      setKontak(currentUser.kontak ?? '');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setFormError('');
      setFieldErrors({});
      setTab('profil');
    }
  }, [profileModalOpen, currentUser]);

  if (!profileModalOpen || !currentUser) return null;

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFieldErrors({});
    setSubmitting(true);
    try {
      const res = await updateProfile({ nama: nama.trim(), kontak: kontak.trim() });
      if (res.ok) {
        closeProfileModal();
      } else {
        setFormError(res.error ?? 'Gagal memperbarui profil.');
        setFieldErrors(res.fieldErrors ?? {});
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFieldErrors({});
    if (newPassword !== confirmPassword) {
      setFieldErrors({ password: ['Konfirmasi kata sandi baru tidak cocok.'] });
      return;
    }
    setSubmitting(true);
    try {
      const res = await updatePassword({
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: confirmPassword,
      });
      if (res.ok) {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        closeProfileModal();
      } else {
        setFormError(res.error ?? 'Gagal memperbarui kata sandi.');
        setFieldErrors(res.fieldErrors ?? {});
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="bg-light-surface-container-lowest w-full max-w-md rounded-xl border border-light-outline-variant shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-light-outline-variant bg-light-surface-container-low/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-light-primary text-light-on-primary text-label-lg font-bold flex items-center justify-center shrink-0">
              {getInitials(currentUser.nama)}
            </div>
            <div>
              <h2 id="profile-modal-title" className="text-title-md font-bold text-light-on-surface">
                Profil &amp; Keamanan Akun
              </h2>
              <p className="text-label-sm text-light-outline capitalize">
                @{currentUser.username} · {currentUser.role}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeProfileModal}
            className="p-1.5 rounded-md text-light-outline hover:text-light-on-surface hover:bg-light-surface-container"
            aria-label="Tutup modal profil"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 border-b border-light-outline-variant text-label-md font-semibold">
          <button
            type="button"
            onClick={() => {
              setTab('profil');
              setFormError('');
              setFieldErrors({});
            }}
            className={`py-3 transition-colors border-b-2 ${
              tab === 'profil'
                ? 'border-light-primary text-light-primary bg-light-primary-container/20'
                : 'border-transparent text-light-on-surface-variant hover:bg-light-surface-container-low'
            }`}
          >
            Data Profil
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('password');
              setFormError('');
              setFieldErrors({});
            }}
            className={`py-3 transition-colors border-b-2 ${
              tab === 'password'
                ? 'border-light-primary text-light-primary bg-light-primary-container/20'
                : 'border-transparent text-light-on-surface-variant hover:bg-light-surface-container-low'
            }`}
          >
            Ganti Kata Sandi
          </button>
        </div>

        <div className="p-6 space-y-4">
          {formError && (
            <div className="p-3 rounded-md bg-error-container text-on-error-container text-body-sm font-medium">
              {formError}
            </div>
          )}

          {tab === 'profil' ? (
            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-body-sm p-3 rounded-md bg-light-surface-container-low border border-light-outline-variant/60">
                <div>
                  <span className="block text-label-sm text-light-outline">Email</span>
                  <span className="font-medium text-light-on-surface break-all">
                    {currentUser.email}
                  </span>
                </div>
                <div>
                  <span className="block text-label-sm text-light-outline">Username</span>
                  <span className="font-medium text-light-on-surface">{currentUser.username}</span>
                </div>
              </div>

              <div>
                <label className="block text-label-md font-semibold text-light-on-surface mb-1">
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  required
                  maxLength={255}
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-md border border-light-outline-variant text-body-md"
                />
                {fieldErrors.nama?.[0] && (
                  <p className="mt-1 text-label-sm text-error">{fieldErrors.nama[0]}</p>
                )}
              </div>

              <div>
                <label className="block text-label-md font-semibold text-light-on-surface mb-1">
                  Nomor Kontak *
                </label>
                <input
                  type="text"
                  required
                  minLength={8}
                  maxLength={20}
                  value={kontak}
                  onChange={(e) => setKontak(e.target.value)}
                  placeholder="081234567890"
                  className="w-full px-3.5 py-2 rounded-md border border-light-outline-variant text-body-md"
                />
                {fieldErrors.kontak?.[0] && (
                  <p className="mt-1 text-label-sm text-error">{fieldErrors.kontak[0]}</p>
                )}
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={closeProfileModal}
                  className="px-4 py-2 rounded-md border border-light-outline-variant text-label-md font-semibold disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-md bg-light-primary text-light-on-primary text-label-md font-semibold disabled:opacity-50"
                >
                  {submitting ? 'Menyimpan...' : 'Simpan Profil'}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-label-md font-semibold text-light-on-surface mb-1">
                  Kata Sandi Saat Ini *
                </label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-md border border-light-outline-variant text-body-md"
                />
                {fieldErrors.current_password?.[0] && (
                  <p className="mt-1 text-label-sm text-error">{fieldErrors.current_password[0]}</p>
                )}
              </div>

              <div>
                <label className="block text-label-md font-semibold text-light-on-surface mb-1">
                  Kata Sandi Baru (Min. 8 karakter) *
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-md border border-light-outline-variant text-body-md"
                />
                {fieldErrors.password?.[0] && (
                  <p className="mt-1 text-label-sm text-error">{fieldErrors.password[0]}</p>
                )}
              </div>

              <div>
                <label className="block text-label-md font-semibold text-light-on-surface mb-1">
                  Konfirmasi Kata Sandi Baru *
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-md border border-light-outline-variant text-body-md"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={closeProfileModal}
                  className="px-4 py-2 rounded-md border border-light-outline-variant text-label-md font-semibold disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-md bg-light-primary text-light-on-primary text-label-md font-semibold disabled:opacity-50"
                >
                  {submitting ? 'Memperbarui...' : 'Ubah Kata Sandi'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
