import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { BrandMark } from './BrandMark';

export const AuthModal: React.FC = () => {
  const {
    authModalOpen,
    authRedirectTarget,
    closeAuthModal,
    login,
    quickLoginAs,
    navigate,
  } = useApp();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!authModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password) {
      setError('Mohon isi email/username dan kata sandi.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await login(identifier, password);
      if (!res.ok) {
        setError(res.error ?? 'Gagal masuk.');
        return;
      }
      const next = authRedirectTarget;
      closeAuthModal();
      if (next) {
        navigate(next);
      } else if (res.user?.role === 'pengelola') {
        navigate({ name: 'admin-dashboard' });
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
      aria-labelledby="auth-modal-title"
    >
      <div className="bg-light-surface-container-lowest w-full max-w-md rounded-xl border border-light-outline-variant shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-light-outline-variant bg-light-surface-container-low/60">
          <div className="flex items-center gap-2.5">
            <BrandMark size="sm" />
            <div>
              <h2 id="auth-modal-title" className="text-title-md text-light-on-surface font-bold">
                Masuk ke Nusaloka
              </h2>
              <p className="text-label-md text-light-outline">
                Lanjutkan pemesanan paket wisata Anda
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            className="p-1.5 rounded-md text-light-outline hover:text-light-on-surface hover:bg-light-surface-container transition-colors"
            aria-label="Tutup modal"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="flex items-start gap-2.5 p-3 rounded-md bg-error-container text-on-error-container text-body-md">
              <span className="material-symbols-outlined text-[18px] mt-0.5 shrink-0">error</span>
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-label-md text-light-on-surface-variant mb-1.5">
              Email atau Username
            </label>
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="budi@nusaloka.id"
              className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary focus:border-light-primary"
            />
          </div>

          <div>
            <label className="block text-label-md text-light-on-surface-variant mb-1.5">
              Kata Sandi
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                className="w-full px-3.5 py-2.5 pr-10 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary focus:border-light-primary"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-light-outline hover:text-light-on-surface p-1"
                aria-label="Tampilkan atau sembunyikan kata sandi"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded-md bg-light-primary hover:bg-light-on-primary-container text-light-on-primary text-label-lg font-semibold transition-colors disabled:opacity-50"
          >
            {submitting ? 'Memproses...' : 'Masuk Sekarang'}
          </button>

          <div className="pt-2 border-t border-light-outline-variant space-y-2.5">
            <p className="text-label-md text-light-outline text-center">Atau masuk cepat akun demo:</p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={() => void quickLoginAs('wisatawan')}
                className="px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-low hover:bg-light-primary-container hover:border-light-primary text-label-md text-light-on-surface font-semibold transition-colors whitespace-nowrap disabled:opacity-50"
              >
                Wisatawan (Budi)
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void quickLoginAs('pengelola')}
                className="px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-low hover:bg-light-secondary-container hover:border-light-secondary text-label-md text-light-on-surface font-semibold transition-colors whitespace-nowrap disabled:opacity-50"
              >
                Pengelola (Admin)
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 text-body-md">
            <button
              type="button"
              onClick={() => {
                closeAuthModal();
                navigate({ name: 'login', redirectAfter: authRedirectTarget ?? undefined });
              }}
              className="text-light-outline hover:text-light-on-surface underline-offset-2 hover:underline text-label-md"
            >
              Halaman Login Penuh
            </button>
            <button
              type="button"
              onClick={() => {
                closeAuthModal();
                navigate({ name: 'register' });
              }}
              className="text-light-primary font-semibold hover:underline text-label-md"
            >
              Belum punya akun? Daftar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
