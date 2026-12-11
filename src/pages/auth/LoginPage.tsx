import React, { useState } from 'react';
import { BrandMark } from '../../components/BrandMark';
import { SafeImage } from '../../components/SafeImage';
import { useApp } from '../../context/AppContext';
import { IMAGES } from '../../data/seedData';
import { AppRoute } from '../../types';

interface LoginPageProps {
  redirectAfter?: AppRoute;
}

export const LoginPage: React.FC<LoginPageProps> = ({ redirectAfter }) => {
  const { login, quickLoginAs, navigate } = useApp();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ login?: string; password?: string }>({});
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const nextErr: { login?: string; password?: string } = {};
    if (!identifier.trim()) {
      nextErr.login = 'Email atau username wajib diisi.';
    }
    if (!password) {
      nextErr.password = 'Kata sandi wajib diisi.';
    }
    setFieldErrors(nextErr);
    if (Object.keys(nextErr).length > 0) return;

    setSubmitting(true);
    try {
      const res = await login(identifier.trim(), password);
      if (!res.ok) {
        setFormError(res.error ?? 'Kredensial tidak valid.');
        if (res.fieldErrors) {
          setFieldErrors({
            login: res.fieldErrors.login?.[0],
            password: res.fieldErrors.password?.[0],
          });
        }
        return;
      }

      if (redirectAfter) {
        navigate(redirectAfter);
      } else if (res.user?.role === 'pengelola') {
        navigate({ name: 'admin-dashboard' });
      } else {
        navigate({ name: 'home' });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 sm:grid-cols-12 bg-light-surface-container-lowest">
      {/* Left Visual */}
      <div className="sm:col-span-6 relative bg-light-inverse-surface overflow-hidden min-h-[300px] sm:min-h-screen flex">
        <SafeImage
          src={IMAGES.heroRajaAmpat}
          alt="Kepulauan Raja Ampat"
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
        <div className="relative z-10 w-full bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-slate-950/20 p-6 sm:p-7 lg:p-9 flex flex-col justify-between gap-8">
          <button
            type="button"
            onClick={() => navigate({ name: 'home' })}
            className="inline-flex items-center gap-2.5 bg-white rounded-xl px-3.5 py-2 shadow-md self-start hover:opacity-95 transition-opacity"
          >
            <BrandMark size="md" />
            <div className="text-left">
              <div className="text-title-md font-extrabold text-light-primary leading-tight">
                Nusaloka
              </div>
              <div className="text-[11px] font-medium text-light-on-surface-variant leading-tight">
                Wisata Nusantara
              </div>
            </div>
          </button>

          <div className="max-w-lg space-y-2.5">
            <h2 className="text-headline-sm md:text-headline-md lg:text-headline-lg text-white font-extrabold leading-tight">
              Jelajahi Keindahan Nusantara Bersama Pemandu Lokal Terpercaya
            </h2>
            <p className="text-body-md lg:text-body-lg text-slate-200 leading-relaxed">
              Masuk ke akun Nusaloka untuk memesan paket wisata pilihan, memantau kuota
              keberangkatan, dan mengelola tiket perjalanan Anda.
            </p>
          </div>
        </div>
      </div>

      {/* Right Form */}
      <div className="sm:col-span-6 flex items-center justify-center p-6 sm:p-8 lg:p-10 bg-light-surface-container-lowest">
        <div className="w-full max-w-[400px] space-y-5">

          <button
            type="button"
            onClick={() => navigate({ name: 'home' })}
            className="inline-flex items-center gap-1.5 text-label-md font-semibold text-light-primary hover:underline"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            <span>Kembali ke Beranda</span>
          </button>

          <div>
            <h1 className="text-headline-md sm:text-headline-lg text-light-on-surface font-extrabold">
              Masuk ke Akun Anda
            </h1>
            <p className="text-body-md text-light-on-surface-variant mt-1.5 leading-relaxed">
              Gunakan email dan kata sandi akun Wisatawan atau Pengelola yang terdaftar.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4 pt-1">
            {formError && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-error-container text-on-error-container text-label-md font-medium">
                <span className="material-symbols-outlined text-[17px] mt-0.5 shrink-0">
                  error
                </span>
                <span>{formError}</span>
              </div>
            )}

            <div>
              <label className="block text-label-md font-semibold text-light-on-surface mb-1.5">
                Email atau Username
              </label>
              <div className="relative">
                <span className="material-symbols-outlined text-[18px] text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                  mail
                </span>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (fieldErrors.login) {
                      setFieldErrors((prev) => ({ ...prev, login: undefined }));
                    }
                  }}
                  placeholder="pengelola@nusaloka.id atau budi_wisata"
                  className={`w-full pl-10 pr-3.5 py-2.5 rounded-lg border text-body-md text-light-on-surface bg-light-surface-container-lowest focus:outline-none focus:ring-2 ${
                    fieldErrors.login
                      ? 'border-error focus:ring-error/30'
                      : 'border-light-outline-variant focus:ring-light-primary'
                  }`}
                />
              </div>
              {fieldErrors.login && (
                <div className="mt-1.5 px-3 py-1.5 rounded-sm bg-error-container text-on-error-container text-label-md font-medium flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px] shrink-0">error</span>
                  <span>{fieldErrors.login}</span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-label-md font-semibold text-light-on-surface mb-1.5">
                Kata Sandi
              </label>
              <div className="relative">
                <span className="material-symbols-outlined text-[18px] text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                  lock
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({ ...prev, password: undefined }));
                    }
                  }}
                  placeholder="Masukkan kata sandi"
                  className={`w-full pl-10 pr-10 py-2.5 rounded-lg border text-body-md text-light-on-surface bg-light-surface-container-lowest focus:outline-none focus:ring-2 ${
                    fieldErrors.password
                      ? 'border-error focus:ring-error/30'
                      : 'border-light-outline-variant focus:ring-light-primary'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-light-outline hover:text-light-on-surface p-1"
                  aria-label="Toggle visibilitas kata sandi"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
              {fieldErrors.password && (
                <div className="mt-1.5 px-3 py-1.5 rounded-sm bg-error-container text-on-error-container text-label-md font-medium flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px] shrink-0">error</span>
                  <span>{fieldErrors.password}</span>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-sm bg-light-primary hover:bg-light-on-primary-container text-light-on-primary text-label-lg font-bold transition-colors disabled:opacity-50"
            >
              {submitting ? 'Memproses...' : 'Masuk'}
            </button>
          </form>

          <div className="pt-4 border-t border-light-outline-variant space-y-4">
            <div className="text-center text-body-md text-light-on-surface-variant">
              <span>Belum punya akun Wisatawan? </span>
              <button
                type="button"
                onClick={() => navigate({ name: 'register' })}
                className="text-light-primary font-bold hover:underline"
              >
                Daftar Sekarang
              </button>
            </div>

            <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-3 space-y-2">
              <p className="text-label-sm font-semibold text-light-on-surface-variant text-center">
                Atau coba langsung tanpa daftar:
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void quickLoginAs('wisatawan', redirectAfter)}
                  className="px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-primary-container hover:border-light-primary text-label-md font-semibold text-light-on-surface transition-colors disabled:opacity-50"
                >
                  Masuk Wisatawan
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void quickLoginAs('pengelola')}
                  className="px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-secondary-container hover:border-light-secondary text-label-md font-semibold text-light-on-surface transition-colors disabled:opacity-50"
                >
                  Masuk Pengelola
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
