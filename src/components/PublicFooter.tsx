import React from 'react';
import { useApp } from '../context/AppContext';
import { BrandMark } from './BrandMark';

const APP_VERSION =
  (import.meta.env.VITE_APP_VERSION as string | undefined)?.trim() || 'v1.0.0';

export const PublicFooter: React.FC = () => {
  const { navigate } = useApp();

  return (
    <footer className="bg-light-inverse-surface text-light-inverse-on-surface mt-auto border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center">
              <BrandMark size="lg" variant="cream" />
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
            <h3 className="text-label-lg text-white font-semibold">Kontak Kami</h3>
            <ul className="space-y-2 text-body-md text-slate-300">
              <li>
                <a
                  href="https://mail.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-light-inverse-primary transition-colors"
                >
                  Email
                </a>
              </li>
              <li>
                <a
                  href="https://www.whatsapp.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-light-inverse-primary transition-colors"
                >
                  WhatsApp
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-label-md text-slate-400">
          <p>© 2026 Nusaloka ({APP_VERSION})</p>
          <div className="flex items-center gap-4">
            <span>Bahasa Indonesia · IDR (Rp)</span>
          </div>
        </div>
      </div>
    </footer>
  );
};