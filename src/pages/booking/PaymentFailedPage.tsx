import React from 'react';
import { PublicFooter } from '../../components/PublicFooter';
import { PublicNavbar } from '../../components/PublicNavbar';
import { useApp } from '../../context/AppContext';
import { formatDateId, formatRupiah } from '../../utils/formatters';

interface PaymentFailedPageProps {
  reservationId: string;
}

export const PaymentFailedPage: React.FC<PaymentFailedPageProps> = ({ reservationId }) => {
  const { getReservation, getPackage, cancelReservation, navigate } = useApp();
  const reservation = getReservation(reservationId);
  const pkg = reservation ? getPackage(reservation.paket_wisata_id) : undefined;

  const handleCancel = async () => {
    if (reservation) {
      await cancelReservation(reservation.id);
    }
    navigate({ name: 'my-reservations' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      <PublicNavbar />

      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-xl bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-6 sm:p-8 shadow-sm space-y-6">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-error-container text-error mx-auto flex items-center justify-center">
              <span className="material-symbols-outlined text-4xl filled">error</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <span className="px-3 py-1 rounded-md bg-warning-container text-on-warning-container text-label-md font-bold">
                Pending
              </span>
              <span className="px-3 py-1 rounded-md bg-error-container text-on-error-container text-label-md font-bold">
                Pembayaran Gagal
              </span>
            </div>
            <h1 className="text-headline-md sm:text-headline-lg font-extrabold text-light-on-surface">
              Proses Pembayaran Gagal (Simulasi)
            </h1>
            <p className="text-body-md text-light-on-surface-variant">
              Transaksi belum berhasil diproses. Kursi reservasi Anda masih berstatus{' '}
              <strong>Pending</strong> dan dapat dibayar ulang atau dibatalkan.
            </p>
          </div>

          {reservation && (
            <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-5 space-y-2.5 text-body-md">
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">ID Reservasi</span>
                <span className="font-mono font-bold text-light-on-surface">
                  #{reservation.id}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-light-on-surface-variant">Paket Wisata</span>
                <span className="font-semibold text-right">{pkg?.nama_paket ?? '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Tanggal Kunjungan</span>
                <span>{formatDateId(reservation.tanggal_kunjungan)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Total Tagihan</span>
                <span className="font-bold text-error tabular-nums">
                  {formatRupiah(reservation.total)}
                </span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => void handleCancel()}
              className="py-2.5 px-4 rounded-md border border-error/40 text-error hover:bg-error-container/50 text-label-lg font-semibold transition-colors"
            >
              Batalkan Reservasi
            </button>
            <button
              type="button"
              onClick={() =>
                reservation
                  ? navigate({ name: 'checkout', reservationId: reservation.id })
                  : navigate({ name: 'my-reservations' })
              }
              className="py-2.5 px-4 rounded-md bg-light-primary hover:bg-light-on-primary-container text-light-on-primary text-label-lg font-semibold transition-colors"
            >
              Coba Bayar Lagi
            </button>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
};
