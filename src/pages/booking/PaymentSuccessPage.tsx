import React from 'react';
import { PublicFooter } from '../../components/PublicFooter';
import { PublicNavbar } from '../../components/PublicNavbar';
import { useApp } from '../../context/AppContext';
import { formatDateId, formatDateTimeId, formatRupiah } from '../../utils/formatters';

interface PaymentSuccessPageProps {
  reservationId: string;
}

export const PaymentSuccessPage: React.FC<PaymentSuccessPageProps> = ({ reservationId }) => {
  const { getReservation, getPackage, navigate } = useApp();
  const reservation = getReservation(reservationId);
  const pkg = reservation ? getPackage(reservation.paket_wisata_id) : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      <PublicNavbar />

      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-xl bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-6 sm:p-8 shadow-sm space-y-6">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-success-container text-success mx-auto flex items-center justify-center">
              <span className="material-symbols-outlined text-4xl filled">check_circle</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <span className="px-3 py-1 rounded-md bg-success-container text-on-success-container text-label-md font-bold">
                Confirmed
              </span>
              <span className="px-3 py-1 rounded-md bg-light-primary-container text-light-on-primary-container text-label-md font-bold">
                Pembayaran Berhasil
              </span>
            </div>
            <h1 className="text-headline-md sm:text-headline-lg font-extrabold text-light-on-surface">
              Reservasi Anda Dikonfirmasi!
            </h1>
            <p className="text-body-md text-light-on-surface-variant">
              Simpan kode booking di bawah ini sebagai bukti pemesanan paket wisata Anda.
            </p>
          </div>

          {reservation && (
            <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-5 space-y-3 text-body-md">
              <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
                <span className="text-light-on-surface-variant">ID Reservasi</span>
                <span className="font-mono text-title-md font-bold text-light-primary">
                  #{reservation.id}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-light-on-surface-variant">Paket Wisata</span>
                <span className="font-semibold text-light-on-surface text-right">
                  {pkg?.nama_paket ?? '-'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Tanggal Kunjungan</span>
                <span className="font-semibold text-light-on-surface">
                  {formatDateId(reservation.tanggal_kunjungan)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Jumlah Peserta</span>
                <span className="font-semibold tabular-nums">
                  {reservation.kuantitas} Orang
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Metode Pembayaran</span>
                <span className="font-semibold">
                  {reservation.pembayaran_simulasi?.metode_simulasi ?? '-'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Waktu Bayar</span>
                <span className="tabular-nums">
                  {formatDateTimeId(reservation.pembayaran_simulasi?.waktu_bayar ?? undefined)}
                </span>
              </div>
              <div className="pt-3 border-t border-light-outline-variant flex justify-between items-baseline">
                <span className="font-bold text-light-on-surface">Total Dibayar</span>
                <span className="text-title-lg font-extrabold text-success tabular-nums">
                  {formatRupiah(reservation.pembayaran_simulasi?.nominal ?? reservation.total)}
                </span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => navigate({ name: 'my-reservations' })}
              className="py-2.5 px-4 rounded-md bg-light-primary hover:bg-light-on-primary-container text-light-on-primary text-label-lg font-semibold transition-colors"
            >
              Lihat Riwayat Reservasi
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'home' })}
              className="py-2.5 px-4 rounded-md border border-light-outline-variant hover:bg-light-surface-container-low text-light-on-surface text-label-lg font-semibold transition-colors"
            >
              Kembali ke Beranda
            </button>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
};
