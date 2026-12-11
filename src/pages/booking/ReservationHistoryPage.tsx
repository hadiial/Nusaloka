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
    reservationsLoading,
    reservationsError,
    refreshReservations,
    getPackage,
    getDestination,
    getCity,
    cancelReservation,
    navigate,
    openAuthModal,
  } = useApp();

  const [activeTab, setActiveTab] = useState<TabFilter>('Semua');
  const [detailTarget, setDetailTarget] = useState<Reservation | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Reservation | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const userReservations = useMemo(() => {
    if (!currentUser) return [];
    if (/^\d+$/.test(currentUser.id)) {
      return reservations.filter((r) => r.wisatawan_id === currentUser.id);
    }
    return reservations;
  }, [reservations, currentUser]);

  const filtered = useMemo(() => {
    if (activeTab === 'Semua') return userReservations;
    return userReservations.filter((r) => r.status_reservasi === activeTab);
  }, [userReservations, activeTab]);

  const statusBadge = (status: ReservationStatus) => {
    if (status === 'confirmed') return 'bg-success-container text-on-success-container';
    if (status === 'pending') return 'bg-warning-container text-on-warning-container';
    return 'bg-error-container text-on-error-container';
  };

  const paymentStatusLabel = (res: Reservation) => {
    if (res.pembayaran_simulasi?.status_pembayaran === 'berhasil') return 'Berhasil';
    if (res.pembayaran_simulasi?.status_pembayaran === 'gagal') return 'Gagal';
    if (res.status_reservasi === 'cancelled') return 'Dibatalkan';
    return 'Menunggu Pembayaran';
  };

  const tabLabel = (tab: TabFilter) => {
    if (tab === 'Semua') return 'Semua';
    if (tab === 'pending') return 'Pending';
    if (tab === 'confirmed') return 'Confirmed';
    return 'Cancelled';
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen flex flex-col bg-light-surface">
        <PublicNavbar />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
          <span className="material-symbols-outlined text-5xl text-light-primary">lock</span>
          <h1 className="text-headline-md font-bold">Login untuk Melihat Riwayat Reservasi</h1>
          <p className="text-body-md text-light-on-surface-variant max-w-md">
            Masuk dengan akun wisatawan Anda untuk memantau status pesanan, melanjutkan simulasi
            pembayaran, atau membatalkan reservasi.
          </p>
          <button
            type="button"
            onClick={() => openAuthModal({ name: 'my-reservations' })}
            className="px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary text-label-lg font-semibold"
          >
            Login Sekarang
          </button>
        </div>
        <PublicFooter />
      </div>
    );
  }

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await cancelReservation(cancelTarget.id);
    } finally {
      setCancelling(false);
      setCancelTarget(null);
    }
  };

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
              Pantau seluruh pemesanan paket wisata dan status simulasi pembayaran Anda.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ name: 'packages' })}
            className="px-4 py-2.5 rounded-md bg-light-primary hover:bg-light-on-primary-container text-light-on-primary text-label-lg font-semibold inline-flex items-center gap-2 self-start sm:self-auto"
          >
            <span className="material-symbols-outlined text-[19px]">add</span>
            <span>Pesan Paket Baru</span>
          </button>
        </div>

        {/* Status Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-light-outline-variant pb-3">
          {(['Semua', 'pending', 'confirmed', 'cancelled'] as TabFilter[]).map((tab) => {
            const count =
              tab === 'Semua'
                ? userReservations.length
                : userReservations.filter((r) => r.status_reservasi === tab).length;
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-md text-label-lg font-semibold transition-colors inline-flex items-center gap-2 ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                <span>{tabLabel(tab)}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] tabular-nums ${
                    active ? 'bg-white/20 text-white' : 'bg-light-surface-container text-light-outline'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {reservationsError && (
          <div className="p-3.5 rounded-lg bg-error-container/70 text-on-error-container text-body-md flex items-center justify-between gap-3">
            <span>{reservationsError}</span>
            <button
              type="button"
              onClick={() => void refreshReservations()}
              className="px-3 py-1 rounded-md bg-error text-on-error text-label-md font-semibold whitespace-nowrap"
            >
              Muat Ulang
            </button>
          </div>
        )}

        {reservationsLoading && userReservations.length === 0 ? (
          <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-12 text-center text-body-md text-light-outline">
            Memuat riwayat reservasi dari server...
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-12 text-center space-y-3">
            <span className="material-symbols-outlined text-5xl text-light-outline">
              event_busy
            </span>
            <h3 className="text-title-lg font-bold text-light-on-surface">
              Belum ada reservasi pada kategori ini
            </h3>
            <p className="text-body-md text-light-on-surface-variant">
              Jelajahi paket wisata terkurasi Nusaloka untuk mulai memesan perjalanan Anda.
            </p>
            <button
              type="button"
              onClick={() => navigate({ name: 'packages' })}
              className="px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary text-label-lg font-semibold"
            >
              Lihat Paket Wisata
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block bg-light-surface-container-lowest rounded-lg border border-light-outline-variant overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-light-surface-container-low border-b border-light-outline-variant text-label-md text-light-on-surface-variant">
                    <tr>
                      <th className="py-3.5 px-4 font-semibold">ID</th>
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
                      const pkg = getPackage(res.paket_wisata_id);
                      const firstDest = pkg?.destinasi?.[0]
                        ? getDestination(pkg.destinasi[0].tempat_wisata_id)
                        : undefined;
                      const city = firstDest ? getCity(firstDest.kota_id) : undefined;
                      return (
                        <tr key={res.id} className="hover:bg-light-surface-container-low/40">
                          <td className="py-4 px-4 font-mono text-label-md font-bold text-light-primary whitespace-nowrap">
                            #{res.id}
                          </td>
                          <td className="py-4 px-4">
                            <div className="font-semibold text-light-on-surface">
                              {pkg?.nama_paket ?? 'Paket Wisata'}
                            </div>
                            <div className="text-label-md text-light-outline">
                              {city?.nama_kota ?? 'Nusantara'}
                            </div>
                          </td>
                          <td className="py-4 px-4 whitespace-nowrap tabular-nums">
                            {formatDateId(res.tanggal_kunjungan)}
                          </td>
                          <td className="py-4 px-4 whitespace-nowrap tabular-nums">
                            {res.kuantitas} org
                          </td>
                          <td className="py-4 px-4 font-bold text-light-on-surface whitespace-nowrap tabular-nums">
                            {formatRupiah(res.total)}
                          </td>
                          <td className="py-4 px-4 whitespace-nowrap">
                            <span
                              className={`inline-flex px-2.5 py-1 rounded text-label-sm font-bold capitalize ${statusBadge(
                                res.status_reservasi,
                              )}`}
                            >
                              {res.status_reservasi}
                            </span>
                            <div className="text-[11px] text-light-outline mt-0.5">
                              {paymentStatusLabel(res)}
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
                            {res.status_reservasi === 'pending' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    navigate({ name: 'checkout', reservationId: res.id })
                                  }
                                  className="px-3 py-1.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-on-primary-container text-label-md font-semibold"
                                >
                                  Bayar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setCancelTarget(res)}
                                  className="px-3 py-1.5 rounded-md border border-error/40 text-error hover:bg-error-container/50 text-label-md font-semibold"
                                >
                                  Batal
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
                const pkg = getPackage(res.paket_wisata_id);
                return (
                  <div
                    key={res.id}
                    className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-label-md font-bold text-light-primary">
                        #{res.id}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded text-label-sm font-bold capitalize ${statusBadge(
                          res.status_reservasi,
                        )}`}
                      >
                        {res.status_reservasi}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-title-md font-bold text-light-on-surface">
                        {pkg?.nama_paket ?? 'Paket Wisata'}
                      </h3>
                      <p className="text-label-md text-light-outline mt-0.5">
                        {formatDateId(res.tanggal_kunjungan)} • {res.kuantitas} peserta •{' '}
                        {paymentStatusLabel(res)}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-light-outline-variant flex items-center justify-between gap-2">
                      <span className="text-title-md font-extrabold text-light-primary tabular-nums">
                        {formatRupiah(res.total)}
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setDetailTarget(res)}
                          className="px-3 py-1.5 rounded-md border border-light-outline-variant text-label-md font-semibold"
                        >
                          Detail
                        </button>
                        {res.status_reservasi === 'pending' && (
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
          <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-label-md text-light-outline">Detail Reservasi</span>
                <h3 className="font-mono text-title-lg font-bold text-light-primary">
                  #{detailTarget.id}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailTarget(null)}
                className="p-1.5 rounded-md hover:bg-light-surface-container-low"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="rounded-lg bg-light-surface-container-low p-4 space-y-2 text-body-md">
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Status Reservasi</span>
                <span className="font-bold capitalize">{detailTarget.status_reservasi}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Status Pembayaran</span>
                <span className="font-semibold">{paymentStatusLabel(detailTarget)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Metode Pembayaran</span>
                <span>{detailTarget.pembayaran_simulasi?.metode_simulasi ?? '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Waktu Bayar</span>
                <span>
                  {formatDateTimeId(detailTarget.pembayaran_simulasi?.waktu_bayar ?? undefined)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Waktu Pesan</span>
                <span>{formatDateTimeId(detailTarget.created_at)}</span>
              </div>
            </div>

            <div className="space-y-2 text-body-md">
              <div className="flex justify-between gap-4">
                <span className="text-light-outline">Paket</span>
                <span className="font-semibold text-right">
                  {getPackage(detailTarget.paket_wisata_id)?.nama_paket ?? '-'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-outline">Tanggal Kunjungan</span>
                <span>{formatDateId(detailTarget.tanggal_kunjungan)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-outline">Jumlah Peserta</span>
                <span className="tabular-nums">{detailTarget.kuantitas} orang</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-light-outline-variant">
                <span className="font-bold">Total Harga</span>
                <span className="font-extrabold text-light-primary tabular-nums">
                  {formatRupiah(detailTarget.total)}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              {detailTarget.status_reservasi === 'pending' && (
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
      )}

      {/* Cancel Modal */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/60 p-4">
          <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-title-lg font-bold">Batalkan Reservasi #{cancelTarget.id}?</h3>
            <p className="text-body-md text-light-on-surface-variant">
              Kuota sebanyak <strong>{cancelTarget.kuantitas} kursi</strong> akan otomatis
              dikembalikan ke ketersediaan paket wisata.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                disabled={cancelling}
                onClick={() => setCancelTarget(null)}
                className="px-4 py-2 rounded-md border border-light-outline-variant text-label-lg font-semibold disabled:opacity-50"
              >
                Kembali
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={() => void handleConfirmCancel()}
                className="px-4 py-2 rounded-md bg-error text-on-error text-label-lg font-semibold disabled:opacity-50"
              >
                {cancelling ? 'Membatalkan...' : 'Ya, Batalkan'}
              </button>
            </div>
          </div>
        </div>
      )}

      <PublicFooter />
    </div>
  );
};
