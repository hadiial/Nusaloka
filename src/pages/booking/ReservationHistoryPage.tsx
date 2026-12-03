import React, { useMemo, useState } from 'react';
import { PublicFooter } from '../../components/PublicFooter';
import { PublicNavbar } from '../../components/PublicNavbar';
import { useApp } from '../../context/AppContext';
import { Reservation, ReservationStatus } from '../../types';
import { formatDateId, formatDateTimeId, formatRupiah } from '../../utils/formatters';

type TabFilter = 'Semua' | ReservationStatus;

export const ReservationHistoryPage: React.FC = () => {
  const {
    currentUser,
    reservations,
    getPackage,
    getCity,
    cancelReservation,
    navigate,
    openAuthModal,
  } = useApp();

  const [activeTab, setActiveTab] = useState<TabFilter>('Semua');
  const [detailTarget, setDetailTarget] = useState<Reservation | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Reservation | null>(null);

  const userReservations = useMemo(() => {
    if (!currentUser) return [];
    return reservations.filter((r) => r.userId === currentUser.id);
  }, [reservations, currentUser]);

  const filtered = useMemo(() => {
    if (activeTab === 'Semua') return userReservations;
    return userReservations.filter((r) => r.reservationStatus === activeTab);
  }, [userReservations, activeTab]);

  const statusBadge = (status: ReservationStatus) => {
    if (status === 'Confirmed') {
      return 'bg-success-container text-on-success-container';
    }
    if (status === 'Pending') {
      return 'bg-warning-container text-on-warning-container';
    }
    return 'bg-error-container text-on-error-container';
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen flex flex-col bg-light-surface">
        <PublicNavbar />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-8 max-w-md w-full text-center space-y-4">
            <span className="material-symbols-outlined text-5xl text-light-primary">lock</span>
            <h1 className="text-headline-sm font-bold">Masuk untuk Melihat Riwayat</h1>
            <p className="text-body-md text-light-on-surface-variant">
              Silakan login dengan akun wisatawan Anda untuk melihat daftar reservasi dan status
              pembayaran.
            </p>
            <button
              type="button"
              onClick={() => openAuthModal({ name: 'my-reservations' })}
              className="w-full py-2.5 px-4 rounded-md bg-light-primary text-light-on-primary text-label-lg font-semibold"
            >
              Masuk Sekarang
            </button>
          </div>
        </main>
        <PublicFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      <PublicNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-headline-lg-mobile sm:text-headline-lg font-extrabold text-light-on-surface">
              Riwayat Reservasi Saya
            </h1>
            <p className="text-body-md text-light-on-surface-variant mt-1">
              Pantau status pesanan paket wisata Anda, selesaikan pembayaran, atau lihat detail
              e-tiket.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ name: 'packages' })}
            className="px-4 py-2.5 rounded-md bg-light-primary hover:bg-light-on-primary-container text-light-on-primary text-label-lg font-semibold inline-flex items-center gap-2 self-start whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[19px]">add</span>
            <span>Pesan Paket Lain</span>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-light-outline-variant pb-3">
          {(['Semua', 'Pending', 'Confirmed', 'Cancelled'] as TabFilter[]).map((tab) => {
            const count =
              tab === 'Semua'
                ? userReservations.length
                : userReservations.filter((r) => r.reservationStatus === tab).length;
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-md text-label-lg inline-flex items-center gap-2 transition-colors ${
                  active
                    ? 'bg-light-primary text-light-on-primary font-semibold'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                <span>{tab}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                    active ? 'bg-white/20 text-white' : 'bg-light-surface-container text-light-on-surface'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Empty State */}
        {filtered.length === 0 ? (
          <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-12 text-center space-y-3">
            <span className="material-symbols-outlined text-5xl text-light-outline">
              event_busy
            </span>
            <h2 className="text-title-lg font-bold text-light-on-surface">
              Belum Ada Reservasi {activeTab !== 'Semua' ? `(${activeTab})` : ''}
            </h2>
            <p className="text-body-md text-light-on-surface-variant max-w-md mx-auto">
              Jelajahi berbagai pilihan paket wisata Nusantara dan buat reservasi pertama Anda.
            </p>
            <button
              type="button"
              onClick={() => navigate({ name: 'packages' })}
              className="px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary text-label-lg font-semibold"
            >
              Cari Paket Wisata
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block bg-light-surface-container-lowest rounded-xl border border-light-outline-variant overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-light-surface-container-low border-b border-light-outline-variant text-label-md text-light-on-surface-variant">
                    <tr>
                      <th className="py-3.5 px-4 font-semibold">Kode Booking</th>
                      <th className="py-3.5 px-4 font-semibold">Paket Wisata</th>
                      <th className="py-3.5 px-4 font-semibold">Tgl Kunjungan</th>
                      <th className="py-3.5 px-4 font-semibold">Peserta</th>
                      <th className="py-3.5 px-4 font-semibold">Total</th>
                      <th className="py-3.5 px-4 font-semibold">Status</th>
                      <th className="py-3.5 px-4 font-semibold text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant text-body-md">
                    {filtered.map((res) => {
                      const pkg = getPackage(res.packageId);
                      const city = pkg ? getCity(pkg.cityId) : undefined;
                      return (
                        <tr key={res.id} className="hover:bg-light-surface-container-low/40">
                          <td className="py-4 px-4 font-mono text-label-md font-bold text-light-primary whitespace-nowrap">
                            {res.bookingCode}
                          </td>
                          <td className="py-4 px-4">
                            <div className="font-semibold text-light-on-surface">
                              {pkg?.title ?? 'Paket Wisata'}
                            </div>
                            <div className="text-label-md text-light-outline">{city?.name}</div>
                          </td>
                          <td className="py-4 px-4 whitespace-nowrap tabular-nums">
                            {formatDateId(res.visitDate)}
                          </td>
                          <td className="py-4 px-4 whitespace-nowrap tabular-nums">
                            {res.peopleCount} org
                          </td>
                          <td className="py-4 px-4 font-bold text-light-on-surface whitespace-nowrap tabular-nums">
                            {formatRupiah(res.totalPrice)}
                          </td>
                          <td className="py-4 px-4 whitespace-nowrap">
                            <span
                              className={`inline-block px-2.5 py-1 rounded text-label-sm font-bold ${statusBadge(
                                res.reservationStatus,
                              )}`}
                            >
                              {res.reservationStatus}
                            </span>
                            <div className="text-[11px] text-light-outline mt-1">
                              {res.paymentStatus}
                            </div>
                          </td>
                          <td className="py-4 px-4 text-right whitespace-nowrap space-x-2">
                            <button
                              type="button"
                              onClick={() => setDetailTarget(res)}
                              className="px-3 py-1.5 rounded-md border border-light-outline-variant hover:bg-light-surface-container-low text-label-md font-semibold"
                            >
                              Detail
                            </button>
                            {res.reservationStatus === 'Pending' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    navigate({ name: 'checkout', reservationId: res.id })
                                  }
                                  className="px-3 py-1.5 rounded-md bg-light-primary text-light-on-primary text-label-md font-semibold"
                                >
                                  Bayar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setCancelTarget(res)}
                                  className="px-3 py-1.5 rounded-md border border-error/40 text-error hover:bg-error-container/40 text-label-md font-semibold"
                                >
                                  Batalkan
                                </button>
                              </>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-4">
              {filtered.map((res) => {
                const pkg = getPackage(res.packageId);
                return (
                  <div
                    key={res.id}
                    className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-label-md font-bold text-light-primary">
                        {res.bookingCode}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded text-label-sm font-bold ${statusBadge(
                          res.reservationStatus,
                        )}`}
                      >
                        {res.reservationStatus}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-title-md font-bold text-light-on-surface">
                        {pkg?.title ?? 'Paket Wisata'}
                      </h3>
                      <p className="text-label-md text-light-outline mt-0.5">
                        {formatDateId(res.visitDate)} • {res.peopleCount} peserta •{' '}
                        {res.paymentStatus}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-light-outline-variant flex items-center justify-between gap-2">
                      <span className="text-title-md font-extrabold text-light-primary tabular-nums">
                        {formatRupiah(res.totalPrice)}
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setDetailTarget(res)}
                          className="px-3 py-1.5 rounded-md border border-light-outline-variant text-label-md font-semibold"
                        >
                          Detail
                        </button>
                        {res.reservationStatus === 'Pending' && (
                          <button
                            type="button"
                            onClick={() => navigate({ name: 'checkout', reservationId: res.id })}
                            className="px-3 py-1.5 rounded-md bg-light-primary text-light-on-primary text-label-md font-semibold"
                          >
                            Bayar
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </main>

      {/* Detail Modal */}
      {detailTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/60 p-4">
          <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant max-w-lg w-full overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between bg-light-surface-container-low/60">
              <div>
                <h3 className="text-title-lg font-bold text-light-on-surface">Detail Reservasi</h3>
                <p className="font-mono text-label-md text-light-primary font-bold">
                  {detailTarget.bookingCode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailTarget(null)}
                className="p-1.5 rounded-md hover:bg-light-surface-container"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-6 space-y-4 text-body-md">
              <div className="grid grid-cols-2 gap-3 p-4 rounded-lg bg-light-surface-container-low">
                <div>
                  <span className="block text-label-sm text-light-outline">Status Reservasi</span>
                  <span className="font-bold text-light-on-surface">
                    {detailTarget.reservationStatus}
                  </span>
                </div>
                <div>
                  <span className="block text-label-sm text-light-outline">Status Pembayaran</span>
                  <span className="font-bold text-light-on-surface">
                    {detailTarget.paymentStatus}
                  </span>
                </div>
                <div>
                  <span className="block text-label-sm text-light-outline">Metode Pembayaran</span>
                  <span>{detailTarget.paymentMethod ?? '-'}</span>
                </div>
                <div>
                  <span className="block text-label-sm text-light-outline">Tanggal Dibuat</span>
                  <span>{formatDateTimeId(detailTarget.createdAt)}</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-light-outline">Paket Wisata</span>
                  <span className="font-semibold text-right">
                    {getPackage(detailTarget.packageId)?.title}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-light-outline">Tanggal Kunjungan</span>
                  <span>{formatDateId(detailTarget.visitDate)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-light-outline">Jumlah Peserta</span>
                  <span className="tabular-nums">{detailTarget.peopleCount} orang</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-light-outline-variant">
                  <span className="font-bold">Total Biaya</span>
                  <span className="text-title-md font-extrabold text-light-primary tabular-nums">
                    {formatRupiah(detailTarget.totalPrice)}
                  </span>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                {detailTarget.reservationStatus === 'Pending' && (
                  <button
                    type="button"
                    onClick={() => {
                      const id = detailTarget.id;
                      setDetailTarget(null);
                      navigate({ name: 'checkout', reservationId: id });
                    }}
                    className="px-4 py-2 rounded-md bg-light-primary text-light-on-primary text-label-lg font-semibold"
                  >
                    Lanjutkan Pembayaran
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDetailTarget(null)}
                  className="px-4 py-2 rounded-md border border-light-outline-variant text-label-lg font-semibold"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/60 p-4">
          <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-title-lg font-bold text-light-on-surface">
              Batalkan Reservasi {cancelTarget.bookingCode}?
            </h3>
            <p className="text-body-md text-light-on-surface-variant">
              Kuota sebanyak <strong>{cancelTarget.peopleCount} kursi</strong> akan otomatis
              dikembalikan ke paket wisata terkait.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="px-4 py-2 rounded-md border border-light-outline-variant text-label-lg font-semibold"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={() => {
                  cancelReservation(cancelTarget.id);
                  setCancelTarget(null);
                }}
                className="px-4 py-2 rounded-md bg-error text-on-error text-label-lg font-semibold"
              >
                Ya, Batalkan
              </button>
            </div>
          </div>
        </div>
      )}

      <PublicFooter />
    </div>
  );
};
