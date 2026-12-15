import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getInitials } from '../utils/formatters';
import { BrandMark } from './BrandMark';
import { LogoutConfirmModal } from './LogoutConfirmModal';

export const PublicNavbar: React.FC = () => {
  const { route, navigate, currentUser, reservations, logout, openProfileModal } =
    useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleConfirmLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      setLogoutModalOpen(false);
    } finally {
      setLoggingOut(false);
    }
  };

  const pendingCount =
    currentUser?.role === 'wisatawan'
      ? reservations.filter((r) => r.status_reservasi === 'pending').length
      : 0;

  const isActive = (name: string) => route.name === name;

  const navLinkClass = (active: boolean) =>
    `px-3 py-5 text-label-lg whitespace-nowrap transition-colors border-b-2 ${
      active
        ? 'border-light-primary text-light-primary font-semibold'
        : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
    }`;

  return (
    <>
    <header className="sticky top-0 z-40 bg-light-surface-container-lowest/95 backdrop-blur-md border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <button
          type="button"
          onClick={() => navigate({ name: 'home' })}
          className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-md"
        >
          <BrandMark size="md" />
          <div className="leading-tight">
            <span className="block text-title-lg font-extrabold tracking-tight text-light-on-surface">
              Nusaloka
            </span>
            <span className="block text-label-sm uppercase tracking-wider text-light-outline">
              Wisata Nusantara
            </span>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1.5" aria-label="Navigasi utama">
          <button
            type="button"
            onClick={() => navigate({ name: 'home' })}
            className={navLinkClass(isActive('home'))}
          >
            Beranda
          </button>
          <button
            type="button"
            onClick={() => navigate({ name: 'destinations' })}
            className={navLinkClass(
              isActive('destinations') || isActive('destination-detail'),
            )}
          >
            Destinasi
          </button>
          <button
            type="button"
            onClick={() => navigate({ name: 'packages' })}
            className={navLinkClass(isActive('packages') || isActive('package-detail'))}
          >
            Paket Wisata
          </button>
          {currentUser && currentUser.role === 'wisatawan' && (
            <button
              type="button"
              onClick={() => navigate({ name: 'my-reservations' })}
              className={`${navLinkClass(isActive('my-reservations'))} inline-flex items-center gap-1.5`}
            >
              <span>Riwayat Saya</span>
              {pendingCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[11px] font-bold bg-light-secondary text-light-on-secondary tabular-nums">
                  {pendingCount}
                </span>
              )}
            </button>
          )}
          {currentUser && currentUser.role === 'pengelola' && (
            <button
              type="button"
              onClick={() => navigate({ name: 'admin-dashboard' })}
              className="px-3 py-2 rounded-md text-label-lg whitespace-nowrap bg-light-secondary-container text-light-on-secondary-container hover:bg-light-secondary/20 inline-flex items-center gap-1.5 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">admin_panel_settings</span>
              <span>Panel Pengelola</span>
            </button>
          )}
        </nav>

        {/* Desktop Right Auth */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          {currentUser ? (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={openProfileModal}
                title="Ubah Profil & Kata Sandi"
                className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-md bg-light-surface-container-low hover:bg-light-surface-container border border-light-outline-variant transition-colors"
              >
                <div className="w-7 h-7 rounded-full bg-light-primary text-light-on-primary text-label-md font-bold flex items-center justify-center shrink-0">
                  {getInitials(currentUser.nama)}
                </div>
                <div className="text-left leading-tight">
                  <div className="text-label-md text-light-on-surface font-semibold whitespace-nowrap">
                    {currentUser.nama}
                  </div>
                  <div className="text-[11px] text-light-outline capitalize">
                    {currentUser.role === 'pengelola' ? 'Pengelola' : 'Wisatawan'} · Profil
                  </div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setLogoutModalOpen(true)}
                className="px-3 py-2 rounded-md border border-light-outline-variant text-label-md text-light-on-surface-variant hover:text-error hover:border-error/40 hover:bg-error-container/40 transition-colors whitespace-nowrap inline-flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[17px]">logout</span>
                <span>Keluar</span>
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => navigate({ name: 'login' })}
                className="px-4 py-2 rounded-md border border-light-outline-variant text-label-lg text-light-on-surface hover:bg-light-surface-container-low transition-colors whitespace-nowrap font-semibold"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => navigate({ name: 'register' })}
                className="px-4 py-2 rounded-md bg-light-primary hover:bg-light-on-primary-container text-light-on-primary text-label-lg transition-colors whitespace-nowrap font-semibold"
              >
                Daftar
              </button>
            </>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="md:hidden p-2 rounded-md border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low"
          aria-label="Toggle navigasi"
        >
          <span className="material-symbols-outlined text-[22px]">
            {mobileOpen ? 'close' : 'menu'}
          </span>
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-light-outline-variant bg-light-surface-container-lowest px-4 py-4 space-y-2">
          <button
            type="button"
            onClick={() => {
              navigate({ name: 'home' });
              setMobileOpen(false);
            }}
            className={`w-full text-left ${navLinkClass(isActive('home'))}`}
          >
            Beranda
          </button>
          <button
            type="button"
            onClick={() => {
              navigate({ name: 'destinations' });
              setMobileOpen(false);
            }}
            className={`w-full text-left ${navLinkClass(isActive('destinations'))}`}
          >
            Destinasi
          </button>
          <button
            type="button"
            onClick={() => {
              navigate({ name: 'packages' });
              setMobileOpen(false);
            }}
            className={`w-full text-left ${navLinkClass(isActive('packages'))}`}
          >
            Paket Wisata
          </button>
          {currentUser?.role === 'wisatawan' && (
            <button
              type="button"
              onClick={() => {
                navigate({ name: 'my-reservations' });
                setMobileOpen(false);
              }}
              className={`w-full text-left flex items-center justify-between ${navLinkClass(
                isActive('my-reservations'),
              )}`}
            >
              <span>Riwayat Saya</span>
              {pendingCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-label-sm bg-light-secondary text-light-on-secondary">
                  {pendingCount}
                </span>
              )}
            </button>
          )}
          {currentUser?.role === 'pengelola' && (
            <button
              type="button"
              onClick={() => {
                navigate({ name: 'admin-dashboard' });
                setMobileOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-md bg-light-secondary-container text-light-on-secondary-container text-label-lg font-semibold"
            >
              Dashboard Pengelola
            </button>
          )}
          <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-2">
            {currentUser ? (
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openProfileModal();
                  }}
                  className="text-left text-body-md font-semibold text-light-on-surface hover:text-light-primary inline-flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[18px]">manage_accounts</span>
                  <span>{currentUser.nama}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setLogoutModalOpen(true);
                  }}
                  className="px-3 py-1.5 rounded-md border border-error/40 text-error text-label-md font-semibold"
                >
                  Keluar
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    navigate({ name: 'login' });
                  }}
                  className="py-2 rounded-md border border-light-outline-variant text-label-lg text-light-on-surface font-semibold"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    navigate({ name: 'register' });
                  }}
                  className="py-2 rounded-md bg-light-primary text-light-on-primary text-label-lg font-semibold"
                >
                  Daftar
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>

    <LogoutConfirmModal
      open={logoutModalOpen}
      user={currentUser}
      loading={loggingOut}
      onClose={() => setLogoutModalOpen(false)}
      onConfirm={() => void handleConfirmLogout()}
    />
    </>
  );
};
