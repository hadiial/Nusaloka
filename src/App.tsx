/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AuthModal } from './components/AuthModal';
import { ProfileModal } from './components/ProfileModal';
import { ToastBanner } from './components/ToastBanner';
import { AppProvider, useApp } from './context/AppContext';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminDestinationsPage } from './pages/admin/AdminDestinationsPage';
import { AdminMasterDataPage } from './pages/admin/AdminMasterDataPage';
import { AdminPackagesPage } from './pages/admin/AdminPackagesPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminReservationsPage } from './pages/admin/AdminReservationsPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { CheckoutPage } from './pages/booking/CheckoutPage';
import { PaymentFailedPage } from './pages/booking/PaymentFailedPage';
import { PaymentSuccessPage } from './pages/booking/PaymentSuccessPage';
import { ReservationHistoryPage } from './pages/booking/ReservationHistoryPage';
import { DestinationCatalogPage } from './pages/public/DestinationCatalogPage';
import { DestinationDetailPage } from './pages/public/DestinationDetailPage';
import { HomePage } from './pages/public/HomePage';
import { PackageDetailPage } from './pages/public/PackageDetailPage';
import { PackageListPage } from './pages/public/PackageListPage';

const AppRouter: React.FC = () => {
  const { route, currentUser, authLoading, navigate } = useApp();

  const requireAdmin = (node: React.ReactNode) => {
    if (authLoading) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-light-surface p-6 text-body-md text-light-outline">
          Memeriksa sesi pengelola...
        </div>
      );
    }
    if (currentUser?.role === 'pengelola') return node;
    return (
      <div className="min-h-screen flex items-center justify-center bg-light-surface p-6">
        <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-8 max-w-md w-full text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-light-secondary-container text-light-on-secondary-container mx-auto flex items-center justify-center">
            <span className="material-symbols-outlined text-[26px]">admin_panel_settings</span>
          </div>
          <h1 className="text-headline-sm font-bold text-light-on-surface">
            Akses Khusus Pengelola
          </h1>
          <p className="text-body-md text-light-on-surface-variant">
            Silakan masuk menggunakan akun Pengelola untuk membuka panel administrasi Nusaloka.
          </p>
          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              onClick={() => navigate({ name: 'login', redirectAfter: route })}
              className="w-full py-2.5 px-4 rounded-md bg-light-primary text-light-on-primary text-label-lg font-semibold"
            >
              Masuk sebagai Pengelola
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'home' })}
              className="w-full py-2.5 px-4 rounded-md border border-light-outline-variant text-label-lg font-semibold"
            >
              Kembali ke Beranda
            </button>
          </div>
        </div>
      </div>
    );
  };

  switch (route.name) {
    case 'home':
      return <HomePage />;
    case 'destinations':
      return <DestinationCatalogPage />;
    case 'destination-detail':
      return <DestinationDetailPage destinationId={route.id} />;
    case 'packages':
      return <PackageListPage />;
    case 'package-detail':
      return <PackageDetailPage packageId={route.id} />;
    case 'checkout':
      return <CheckoutPage reservationId={route.reservationId} />;
    case 'payment-success':
      return <PaymentSuccessPage reservationId={route.reservationId} />;
    case 'payment-failed':
      return <PaymentFailedPage reservationId={route.reservationId} />;
    case 'my-reservations':
      return <ReservationHistoryPage />;
    case 'login':
      return <LoginPage redirectAfter={route.redirectAfter} />;
    case 'register':
      return <RegisterPage />;
    case 'admin-dashboard':
      return requireAdmin(<AdminDashboardPage />);
    case 'admin-destinations':
      return requireAdmin(<AdminDestinationsPage />);
    case 'admin-packages':
      return requireAdmin(<AdminPackagesPage />);
    case 'admin-reservations':
      return requireAdmin(<AdminReservationsPage />);
    case 'admin-master':
      return requireAdmin(<AdminMasterDataPage tab={route.tab} />);
    case 'admin-reports':
      return requireAdmin(<AdminReportsPage />);
    default:
      return <HomePage />;
  }
};

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
      <AuthModal />
      <ProfileModal />
      <ToastBanner />
    </AppProvider>
  );
}
