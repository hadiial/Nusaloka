import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getInitials } from '../utils/formatters';
import { BrandMark } from './BrandMark';
import { LogoutConfirmModal } from './LogoutConfirmModal';

interface AdminLayoutProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ title, subtitle, children }) => {
  const { route, navigate, currentUser, reservations, packages, logout, openProfileModal } =
    useApp();
  const [masterOpen, setMasterOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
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

  const pendingReservations = reservations.filter((r) => r.status_reservasi === 'pending');

  const navItemClass = (active: boolean) =>
    `w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-label-lg transition-colors text-left ${
      active
        ? 'bg-light-primary-container/80 text-light-on-primary-container font-semibold'
        : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
    }`;

  const subNavClass = (active: boolean) =>
    `w-full flex items-center gap-2.5 pl-10 pr-3 py-2 rounded-md text-label-md transition-colors text-left ${
      active
        ? 'bg-light-primary-container/80 text-light-on-primary-container font-semibold'
        : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
    }`;

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="h-16 px-5 border-b border-light-outline-variant flex items-center gap-2.5 shrink-0">
        <BrandMark size="md" variant="teal" />
        <div className="border-l border-light-outline-variant pl-2.5 leading-tight">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-light-outline">
            Panel Pengelola
          </div>
        </div>
      </div>

      {/* Links */}
      <nav className="flex-1 overflow-y-auto p-3.5 space-y-1" aria-label="Menu Pengelola">
        <button
          type="button"
          onClick={() => {
            navigate({ name: 'admin-dashboard' });
            setMobileMenuOpen(false);
          }}
          className={navItemClass(route.name === 'admin-dashboard')}
        >
          <span className="material-symbols-outlined text-[20px]">dashboard</span>
          <span>Dashboard</span>
        </button>

        <button
          type="button"
          onClick={() => {
            navigate({ name: 'admin-destinations' });
            setMobileMenuOpen(false);
          }}
          className={navItemClass(route.name === 'admin-destinations')}
        >
          <span className="material-symbols-outlined text-[20px]">landscape</span>
          <span>Destinasi Wisata</span>
        </button>

        <button
          type="button"
          onClick={() => {
            navigate({ name: 'admin-packages' });
            setMobileMenuOpen(false);
          }}
          className={navItemClass(route.name === 'admin-packages')}
        >
          <span className="material-symbols-outlined text-[20px]">luggage</span>
          <span>Paket Wisata</span>
        </button>

        <button
          type="button"
          onClick={() => {
            navigate({ name: 'admin-reservations' });
            setMobileMenuOpen(false);
          }}
          className={navItemClass(route.name === 'admin-reservations')}
        >
          <span className="material-symbols-outlined text-[20px]">receipt_long</span>
          <span className="flex-1">Reservasi &amp; Pembayaran</span>
          {pendingReservations.length > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums bg-warning-container text-on-warning-container">
              {pendingReservations.length}
            </span>
          )}
        </button>

        {/* Data Master Collapsible */}
        <div className="pt-2 mt-2 border-t border-light-outline-variant/60">
          <button
            type="button"
            onClick={() => setMasterOpen((v) => !v)}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md text-label-lg transition-colors ${
              route.name === 'admin-master'
                ? 'text-light-primary font-semibold'
                : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
            }`}
          >
            <span className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[20px]">database</span>
              <span>Data Master</span>
            </span>
            <span className="material-symbols-outlined text-[18px]">
              {masterOpen ? 'expand_less' : 'expand_more'}
            </span>
          </button>

          {masterOpen && (
            <div className="mt-1 space-y-0.5">
              <button
                type="button"
                onClick={() => {
                  navigate({ name: 'admin-master', tab: 'kota' });
                  setMobileMenuOpen(false);
                }}
                className={subNavClass(route.name === 'admin-master' && route.tab === 'kota')}
              >
                <span>Kota</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  navigate({ name: 'admin-master', tab: 'kategori' });
                  setMobileMenuOpen(false);
                }}
                className={subNavClass(
                  route.name === 'admin-master' && route.tab === 'kategori',
                )}
              >
                <span>Kategori</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  navigate({ name: 'admin-master', tab: 'fasilitas' });
                  setMobileMenuOpen(false);
                }}
                className={subNavClass(
                  route.name === 'admin-master' && route.tab === 'fasilitas',
                )}
              >
                <span>Fasilitas</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  navigate({ name: 'admin-master', tab: 'tour-guide' });
                  setMobileMenuOpen(false);
                }}
                className={subNavClass(
                  route.name === 'admin-master' && route.tab === 'tour-guide',
                )}
              >
                <span>Tour Guide</span>
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            navigate({ name: 'admin-reports' });
            setMobileMenuOpen(false);
          }}
          className={navItemClass(route.name === 'admin-reports')}
        >
          <span className="material-symbols-outlined text-[20px]">bar_chart</span>
          <span>Laporan</span>
        </button>
      </nav>

      {/* Bottom Actions */}
      <div className="p-3.5 border-t border-light-outline-variant space-y-1.5">
        <button
          type="button"
          onClick={() => navigate({ name: 'home' })}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-label-md text-light-primary hover:bg-light-primary-container/60 transition-colors font-semibold"
        >
          <span className="material-symbols-outlined text-[18px]">public</span>
          <span>Lihat Katalog Publik</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            setLogoutModalOpen(true);
          }}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-label-md text-error hover:bg-error-container/60 transition-colors font-semibold"
        >
          <span className="material-symbols-outlined text-[18px]">logout</span>
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-light-surface">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-light-surface-container-lowest border-r border-light-outline-variant sticky top-0 h-screen print:hidden">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex print:hidden">
          <div
            className="fixed inset-0 bg-light-scrim/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-light-surface-container-lowest h-full border-r border-light-outline-variant z-10">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-light-surface-container-lowest/95 backdrop-blur-md border-b border-light-outline-variant px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 print:hidden">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-md border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low"
              aria-label="Buka menu pengelola"
            >
              <span className="material-symbols-outlined text-[20px]">menu</span>
            </button>
            <div className="min-w-0">
              <h1 className="text-title-lg font-bold text-light-on-surface truncate">{title}</h1>
              {subtitle && (
                <p className="text-label-md text-light-outline truncate hidden sm:block">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative w-10 h-10 rounded-full border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-light-on-surface-variant flex items-center justify-center transition-colors"
                aria-label="Notifikasi reservasi"
              >
                <span className="material-symbols-outlined text-[20px]">notifications</span>
                {pendingReservations.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-light-secondary text-light-on-secondary text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {pendingReservations.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant shadow-xl z-40 overflow-hidden">
                  <div className="px-4 py-3 border-b border-light-outline-variant flex items-center justify-between bg-light-surface-container-low/60">
                    <span className="text-label-lg font-bold text-light-on-surface">
                      Menunggu Pembayaran ({pendingReservations.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-light-outline hover:text-light-on-surface"
                    >
                      <span className="material-symbols-outlined text-[18px]">close</span>
                    </button>
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-light-outline-variant">
                    {pendingReservations.length === 0 ? (
                      <div className="p-4 text-center text-body-md text-light-outline">
                        Semua reservasi telah diproses.
                      </div>
                    ) : (
                      pendingReservations.map((res) => {
                        const pkg = packages.find((p) => p.id === res.paket_wisata_id);
                        return (
                          <button
                            key={res.id}
                            type="button"
                            onClick={() => {
                              setNotifOpen(false);
                              navigate({ name: 'admin-reservations' });
                            }}
                            className="w-full text-left px-4 py-3 hover:bg-light-surface-container-low transition-colors"
                          >
                            <div className="flex items-center justify-between text-label-md font-semibold text-light-on-surface">
                              <span>{res.wisatawan?.nama ?? `Wisatawan #${res.wisatawan_id}`}</span>
                              <span className="font-mono text-light-primary">#{res.id}</span>
                            </div>
                            <p className="text-label-md text-light-outline truncate mt-0.5">
                              {pkg?.nama_paket ?? 'Paket Wisata'} • {res.kuantitas} org
                            </p>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Admin Profile */}
            <button
              type="button"
              onClick={openProfileModal}
              title="Ubah Profil & Kata Sandi"
              className="flex items-center gap-2.5 pl-1 pr-2.5 py-1 rounded-full hover:bg-light-surface-container-low transition-colors"
            >
              <div className="w-9 h-9 rounded-full bg-light-primary text-light-on-primary text-label-md font-bold flex items-center justify-center shrink-0">
                {getInitials(currentUser?.nama ?? 'Admin Nusaloka')}
              </div>
              <div className="hidden sm:block leading-tight text-left">
                <div className="text-label-md font-bold text-light-on-surface">
                  {currentUser?.nama ?? 'Admin Nusaloka'}
                </div>
                <div className="text-[11px] text-light-outline">Pengelola · Profil</div>
              </div>
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>

      <LogoutConfirmModal
        open={logoutModalOpen}
        user={currentUser}
        loading={loggingOut}
        onClose={() => setLogoutModalOpen(false)}
        onConfirm={() => void handleConfirmLogout()}
      />
    </div>
  );
};
