import React, { useState } from 'react';
import { BrandMark } from '../../components/BrandMark';
import { SafeImage } from '../../components/SafeImage';
import { useApp } from '../../context/AppContext';
import { HERO_IMAGES } from '../../utils/assets';

export const RegisterPage: React.FC = () => {
  const { registerTourist, navigate } = useApp();

  const [nama, setNama] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [kontak, setKontak] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');

  const handleConfirmChange = (val: string) => {
    setConfirmPassword(val);
    if (errors.confirmPassword) {
      if (password && val === password) {
        setErrors((prev) => ({ ...prev, confirmPassword: '' }));
      } else if (val && password !== val) {
        setErrors((prev) => ({
          ...prev,
          confirmPassword: 'Konfirmasi kata sandi tidak cocok dengan kata sandi di atas.',
        }));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const next: Record<string, string> = {};
    const trimmedKontak = kontak.trim();
    if (!nama.trim()) next.nama = 'Nama lengkap wajib diisi.';
    if (!username.trim() || username.trim().length < 3) {
      next.username = 'Username minimal 3 karakter.';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Format email belum valid.';
    }
    if (!trimmedKontak) {
      next.kontak = 'Kontak / No. HP wajib diisi.';
    } else if (!/^[0-9+\-\s]{8,20}$/.test(trimmedKontak)) {
      next.kontak = 'Format nomor telepon belum valid (8–20 karakter).';
    }
    if (password.length < 8) next.password = 'Kata sandi minimal 8 karakter.';
    if (password !== confirmPassword) {
      next.confirmPassword = 'Konfirmasi kata sandi tidak cocok dengan kata sandi di atas.';
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      const res = await registerTourist({
        nama: nama.trim(),
        username: username.trim(),
        email: email.trim(),
        kontak: trimmedKontak,
        password,
        password_confirmation: confirmPassword,
      });
      if (!res.ok) {
        setFormError(res.error ?? 'Pendaftaran gagal.');
        if (res.fieldErrors) {
          const mapped: Record<string, string> = {};
          Object.entries(res.fieldErrors).forEach(([key, msgs]) => {
            if (msgs?.[0]) mapped[key] = msgs[0];
          });
          setErrors(mapped);
        }
        return;
      }
      navigate({ name: 'home' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 sm:grid-cols-12 bg-light-surface-container-lowest">
      {/* Left Visual */}
      <div className="sm:col-span-5 relative bg-light-inverse-surface overflow-hidden min-h-[300px] sm:min-h-screen flex">
        <SafeImage
          src={HERO_IMAGES.ubudBali}
          alt="Terasering Sawah Ubud Bali"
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

          <div className="max-w-md space-y-2.5">
            <h2 className="text-headline-sm md:text-headline-md lg:text-headline-lg text-white font-extrabold leading-tight">
              Mulai Rencanakan Perjalanan Impian di Indonesia
            </h2>
            <p className="text-body-md lg:text-body-lg text-slate-200 leading-relaxed">
              Daftar sebagai Wisatawan untuk memesan paket tur resmi, mengakses harga transparan,
              dan menyimpan riwayat perjalanan Anda.
            </p>
          </div>
        </div>
      </div>

      {/* Right Form */}
      <div className="sm:col-span-7 flex items-center justify-center p-6 sm:p-8 lg:p-10 bg-light-surface-container-lowest">
        <div className="w-full max-w-[440px] space-y-5">
          <button
            type="button"
            onClick={() => navigate({ name: 'home' })}
            className="inline-flex items-center gap-1.5 text-label-md font-semibold text-light-primary hover:underline"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            <span>Kembali ke Beranda</span>
          </button>

          <div>
            <h1 className="text-headline-md sm:text-headline-lg font-extrabold text-light-on-surface">
              Registrasi Akun Baru
            </h1>
            <p className="text-body-md text-light-on-surface-variant mt-1.5 leading-relaxed">
              Lengkapi data diri Anda di bawah ini untuk membuat akun Nusaloka.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4 pt-1">
            {formError && (
              <div className="flex items-start gap-2 p-3 rounded-sm bg-error-container text-on-error-container text-label-md font-medium">
                <span className="material-symbols-outlined text-[17px] mt-0.5 shrink-0">error</span>
                <span>{formError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-label-md font-semibold text-light-on-surface mb-1.5">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={nama}
                  onChange={(e) => {
                    setNama(e.target.value);
                    if (errors.nama) setErrors((p) => ({ ...p, nama: '' }));
                  }}
                  placeholder="Nama Anda"
                  className={`w-full px-3.5 py-2.5 rounded-lg border text-body-md text-light-on-surface bg-light-surface-container-lowest focus:outline-none focus:ring-2 ${
                    errors.nama
                      ? 'border-error focus:ring-error/30'
                      : 'border-light-outline-variant focus:ring-light-primary'
                  }`}
                />
                {errors.nama && (
                  <p className="text-label-sm text-error mt-1">{errors.nama}</p>
                )}
              </div>

              <div>
                <label className="block text-label-md font-semibold text-light-on-surface mb-1.5">
                  Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (errors.username) setErrors((p) => ({ ...p, username: '' }));
                  }}
                  placeholder="username_anda"
                  className={`w-full px-3.5 py-2.5 rounded-lg border text-body-md text-light-on-surface bg-light-surface-container-lowest focus:outline-none focus:ring-2 ${
                    errors.username
                      ? 'border-error focus:ring-error/30'
                      : 'border-light-outline-variant focus:ring-light-primary'
                  }`}
                />
                {errors.username && (
                  <p className="text-label-sm text-error mt-1">{errors.username}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-label-md font-semibold text-light-on-surface mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((p) => ({ ...p, email: '' }));
                  }}
                  placeholder="nama@gmail.com"
                  className={`w-full px-3.5 py-2.5 rounded-lg border text-body-md text-light-on-surface bg-light-surface-container-lowest focus:outline-none focus:ring-2 ${
                    errors.email
                      ? 'border-error focus:ring-error/30'
                      : 'border-light-outline-variant focus:ring-light-primary'
                  }`}
                />
                {errors.email && (
                  <p className="text-label-sm text-error mt-1">{errors.email}</p>
                )}
              </div>

              <div>
                <label className="block text-label-md font-semibold text-light-on-surface mb-1.5">
                  Kontak / No. HP
                </label>
                <input
                  type="tel"
                  required
                  value={kontak}
                  onChange={(e) => {
                    setKontak(e.target.value);
                    if (errors.kontak) setErrors((p) => ({ ...p, kontak: '' }));
                  }}
                  placeholder="08xxxxxxxxxx"
                  className={`w-full px-3.5 py-2.5 rounded-lg border text-body-md text-light-on-surface bg-light-surface-container-lowest focus:outline-none focus:ring-2 ${
                    errors.kontak
                      ? 'border-error focus:ring-error/30'
                      : 'border-light-outline-variant focus:ring-light-primary'
                  }`}
                />
                {errors.kontak && (
                  <p className="text-label-sm text-error mt-1">{errors.kontak}</p>
                )}
              </div>
            </div>

            {/* Kata Sandi (full width) */}
            <div>
              <label className="block text-label-md font-semibold text-light-on-surface mb-1.5">
                Kata Sandi
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((p) => ({ ...p, password: '' }));
                  }}
                  placeholder="Minimal 8 karakter"
                  className={`w-full px-3.5 py-2.5 pr-10 rounded-lg border text-body-md text-light-on-surface bg-light-surface-container-lowest focus:outline-none focus:ring-2 ${
                    errors.password
                      ? 'border-error focus:ring-error/30'
                      : 'border-light-outline-variant focus:ring-light-primary'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-light-outline hover:text-light-on-surface p-1"
                  aria-label="Toggle kata sandi"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {showPass ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
              {errors.password && (
                <div className="mt-1.5 px-3 py-1.5 rounded-sm bg-error-container text-on-error-container text-label-md font-medium flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px] shrink-0">error</span>
                  <span>{errors.password}</span>
                </div>
              )}
            </div>

            {/* Konfirmasi Kata Sandi (full width) */}
            <div>
              <label className="block text-label-md font-semibold text-light-on-surface mb-1.5">
                Konfirmasi Kata Sandi
              </label>
              <div className="relative">
                <input
                  type={showConfirmPass ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => handleConfirmChange(e.target.value)}
                  onBlur={() => {
                    if (confirmPassword && password !== confirmPassword) {
                      setErrors((prev) => ({
                        ...prev,
                        confirmPassword:
                          'Konfirmasi kata sandi tidak cocok dengan kata sandi di atas.',
                      }));
                    }
                  }}
                  placeholder="Ulangi kata sandi"
                  className={`w-full px-3.5 py-2.5 pr-10 rounded-lg border text-body-md text-light-on-surface bg-light-surface-container-lowest focus:outline-none focus:ring-2 ${
                    errors.confirmPassword
                      ? 'border-error focus:ring-error/30'
                      : 'border-light-outline-variant focus:ring-light-primary'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-light-outline hover:text-light-on-surface p-1"
                  aria-label="Toggle konfirmasi kata sandi"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {showConfirmPass ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
              {errors.confirmPassword && (
                <div className="mt-1.5 px-3 py-1.5 rounded-sm bg-error-container text-on-error-container text-label-md font-medium flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px] shrink-0">error</span>
                  <span>{errors.confirmPassword}</span>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-sm bg-light-primary hover:bg-light-on-primary-container text-light-on-primary text-label-lg font-bold transition-colors disabled:opacity-50"
            >
              {submitting ? 'Mendaftar...' : 'Daftar'}
            </button>
          </form>

          <div className="pt-4 border-t border-light-outline-variant text-center text-body-md text-light-on-surface-variant">
            <span>Sudah punya akun Nusaloka? </span>
            <button
              type="button"
              onClick={() => navigate({ name: 'login' })}
              className="text-light-primary font-bold hover:underline"
            >
              Masuk di sini
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};