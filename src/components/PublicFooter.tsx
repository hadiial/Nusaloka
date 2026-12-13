import React from 'react';
import { useApp } from '../context/AppContext';
import { BrandMark } from './BrandMark';

export const PublicFooter: React.FC = () => {
  const { navigate } = useApp();

  return (
    <footer className="bg-light-inverse-surface text-light-inverse-on-surface mt-auto border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <BrandMark size="md" />
              <div className="text-title-lg font-extrabold text-white">Nusaloka</div>
            </div>
            <p className="text-body-md text-slate-300 max-w-sm">
              Portal katalog destinasi wisata dan pemesanan paket tur regional terpercaya di
              seluruh Indonesia.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-label-lg text-white font-semibold">Tautan Cepat</h3>
            <ul className="space-y-2 text-body-md text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'home' })}
                  className="hover:text-light-inverse-primary transition-colors"
                >
                  Beranda
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'destinations' })}
                  className="hover:text-light-inverse-primary transition-colors"
                >
                  Destinasi
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'packages' })}
                  className="hover:text-light-inverse-primary transition-colors"
                >
                  Paket Wisata
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-label-lg text-white font-semibold">Kontak &amp; Akun</h3>
            <ul className="space-y-2 text-body-md text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'login' })}
                  className="hover:text-light-inverse-primary transition-colors"
                >
                  Login Wisatawan
                </button>
              </li>
              <li className="text-slate-400">halo@nusaloka.id · +62 21 5098 4410</li>
              <li className="pt-1">
                <button
                  type="button"
                  onClick={() =>
                    navigate({ name: 'login', redirectAfter: { name: 'admin-dashboard' } })
                  }
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-light-primary/25 hover:bg-light-primary text-light-inverse-primary hover:text-white border border-light-inverse-primary/30 text-label-md font-semibold transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    admin_panel_settings
                  </span>
                  <span>Masuk Admin / Pengelola</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-label-md text-slate-400">
          <p>© 2026 Nusaloka. Hak cipta dilindungi undang-undang.</p>
          <div className="flex items-center gap-4">
            <span>Bahasa Indonesia · IDR (Rp)</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
