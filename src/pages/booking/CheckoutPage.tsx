import React, { useState } from 'react';
import { PublicFooter } from '../../components/PublicFooter';
import { PublicNavbar } from '../../components/PublicNavbar';
import { SafeImage } from '../../components/SafeImage';
import { useApp } from '../../context/AppContext';
import { PaymentMethod } from '../../types';
import { formatDateId, formatDurationFromDates, formatRupiah } from '../../utils/formatters';

interface CheckoutPageProps {
  reservationId: string;
}

const PAYMENT_OPTIONS: { method: PaymentMethod; desc: string; icon: string }[] = [
  {
    method: 'Transfer Bank',
    desc: 'Virtual Account BCA, Mandiri, BNI, atau BRI',
    icon: 'account_balance',
  },
  {
    method: 'E-Wallet',
    desc: 'GoPay, OVO, DANA, atau ShopeePay',
    icon: 'account_balance_wallet',
  },
  {
    method: 'QRIS',
    desc: 'Scan QR standar nasional semua aplikasi pembayaran',
    icon: 'qr_code_2',
  },
  {
    method: 'Virtual Account',
    desc: 'Nomor Virtual Account otomatis lintas bank (Simulasi)',
    icon: 'credit_card',
  },
];

export const CheckoutPage: React.FC<CheckoutPageProps> = ({ reservationId }) => {
  const {
    getReservation,
    getPackage,
    getDestination,
    getCity,
    confirmReservationPayment,
    failReservationPayment,
    cancelReservation,
    navigate,
  } = useApp();

  const reservation = getReservation(reservationId);
  const pkg = reservation ? getPackage(reservation.paket_wisata_id) : undefined;
  const firstDest = pkg?.destinasi?.[0]
    ? getDestination(pkg.destinasi[0].tempat_wisata_id)
    : undefined;
  const city = firstDest ? getCity(firstDest.kota_id) : undefined;
  const pkgCover = firstDest?.foto[0]?.url_foto;
  const pkgDuration = pkg
    ? formatDurationFromDates(pkg.tanggal_mulai, pkg.tanggal_selesai)
    : '';

  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('Transfer Bank');
  const [confirmLeaveOpen, setConfirmLeaveOpen] = useState(false);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [processing, setProcessing] = useState(false);

  if (!reservation || !pkg) {
    return (
      <div className="min-h-screen flex flex-col bg-light-surface">
        <PublicNavbar />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
          <span className="material-symbols-outlined text-5xl text-light-outline">receipt_long</span>
          <h1 className="text-headline-md font-bold">Data Reservasi Tidak Ditemukan</h1>
          <button
            type="button"
            onClick={() => navigate({ name: 'packages' })}
            className="px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary text-label-lg font-semibold"
          >
            Kembali ke Paket Wisata
          </button>
        </div>
        <PublicFooter />
      </div>
    );
  }

  const handleBackClick = () => {
    if (reservation.status_reservasi === 'pending') {
      setConfirmLeaveOpen(true);
      return;
    }
    navigate({ name: 'my-reservations' });
  };

  const handlePayNow = async () => {
    setProcessing(true);
    try {
      const res = await confirmReservationPayment(reservation.id, selectedMethod);
      if (res.ok) {
        navigate({ name: 'payment-success', reservationId: reservation.id });
      }
    } finally {
      setProcessing(false);
    }
  };

  const handleSimulateFail = async () => {
    setProcessing(true);
    try {
      const res = await failReservationPayment(reservation.id, selectedMethod);
      if (res.ok) {
        navigate({ name: 'payment-failed', reservationId: reservation.id });
      }
    } finally {
      setProcessing(false);
    }
  };

  const handleCancelConfirm = async () => {
    setProcessing(true);
    try {
      const res = await cancelReservation(reservation.id);
      if (res.ok) {
        setConfirmCancelOpen(false);
        navigate({ name: 'my-reservations' });
      }
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      <PublicNavbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 text-label-md text-light-outline"
            >
              <button
                type="button"
                onClick={handleBackClick}
                className="hover:text-light-primary"
              >
                Riwayat Reservasi
              </button>
              <span>/</span>
              <span className="text-light-on-surface font-semibold">
                Konfirmasi & Pembayaran
              </span>
            </nav>

            <button
              type="button"
              onClick={handleBackClick}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low hover:border-light-primary text-label-md font-semibold text-light-on-surface transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              <span>Kembali</span>
            </button>
          </div>

          <h1 className="text-headline-lg-mobile sm:text-headline-lg font-extrabold text-light-on-surface">
            Konfirmasi Reservasi & Pembayaran
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Ringkasan Reservasi */}
          <section className="lg:col-span-6 bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-6 space-y-5">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-light-outline-variant">
              <div>
                <span className="block text-label-md text-light-outline">ID Reservasi</span>
                <span className="font-mono text-title-md font-bold text-light-primary">
                  #{reservation.id}
                </span>
              </div>
              <span className="px-3 py-1 rounded-md bg-warning-container text-on-warning-container text-label-md font-semibold capitalize">
                {reservation.status_reservasi}
              </span>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-24 h-20 rounded-lg overflow-hidden shrink-0 border border-light-outline-variant">
                <SafeImage src={pkgCover} alt={pkg.nama_paket} className="w-full h-full object-cover" />
              </div>
              <div className="min-w-0">
                <span className="text-label-sm font-semibold text-light-primary uppercase">
                  {city?.nama_kota ?? 'Nusantara'} • {pkgDuration}
                </span>
                <h2 className="text-title-md font-bold text-light-on-surface mt-0.5">{pkg.nama_paket}</h2>
                <p className="text-body-md text-light-on-surface-variant mt-1">
                  Tanggal Kunjungan: <strong>{formatDateId(reservation.tanggal_kunjungan)}</strong>
                </p>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-light-surface-container-low space-y-2 text-body-md">
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Nama Pemesan</span>
                <span className="font-semibold text-light-on-surface">
                  {reservation.wisatawan?.nama ?? '-'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Email</span>
                <span className="text-light-on-surface">
                  {reservation.wisatawan?.email ?? '-'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Kontak</span>
                <span className="text-light-on-surface">
                  {reservation.wisatawan?.kontak ?? '-'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Jumlah Peserta</span>
                <span className="font-semibold text-light-on-surface tabular-nums">
                  {reservation.kuantitas} Orang
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-light-outline-variant space-y-2">
              <div className="flex justify-between text-body-md text-light-on-surface-variant">
                <span className="tabular-nums">
                  Harga Paket ({formatRupiah(reservation.harga_satuan)} × {reservation.kuantitas})
                </span>
                <span className="tabular-nums font-medium">
                  {formatRupiah(reservation.total)}
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-light-outline-variant">
                <span className="text-title-md font-bold text-light-on-surface">
                  Total Pembayaran
                </span>
                <span className="text-headline-md font-extrabold text-light-primary tabular-nums">
                  {formatRupiah(reservation.total)}
                </span>
              </div>
            </div>
          </section>

          {/* Right: Simulasi Pembayaran */}
          <section className="lg:col-span-6 bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-6 space-y-5">
            <div className="flex items-start gap-3 p-4 rounded-lg bg-light-tertiary-container text-light-on-tertiary-container">
              <span className="material-symbols-outlined text-[22px] shrink-0 mt-0.5">info</span>
              <div className="text-body-md">
                <strong className="block font-bold">Mode Simulasi Pembayaran</strong>
                <span>
                  Pilih metode di bawah dan klik Bayar Sekarang untuk mengonfirmasi reservasi.
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-title-md font-bold text-light-on-surface">
                Pilih Metode Pembayaran
              </h2>
              <div className="grid grid-cols-1 gap-3">
                {PAYMENT_OPTIONS.map((opt) => {
                  const active = selectedMethod === opt.method;
                  return (
                    <label
                      key={opt.method}
                      className={`flex items-center gap-3.5 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                        active
                          ? 'border-light-primary bg-light-primary-container/35'
                          : 'border-light-outline-variant hover:bg-light-surface-container-low'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={active}
                        onChange={() => setSelectedMethod(opt.method)}
                        className="text-light-primary focus:ring-light-primary"
                      />
                      <div className="w-10 h-10 rounded-md bg-light-surface-container-low text-light-primary flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[22px]">{opt.icon}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-title-md font-semibold text-light-on-surface">
                          {opt.method}
                        </div>
                        <div className="text-label-md text-light-on-surface-variant">{opt.desc}</div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <button
                type="button"
                disabled={processing || reservation.status_reservasi !== 'pending'}
                onClick={() => void handlePayNow()}
                className="w-full py-3 px-4 rounded-md bg-light-primary hover:bg-light-on-primary-container text-light-on-primary text-label-lg font-semibold transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[20px]">payments</span>
                <span>{processing ? 'Memproses...' : 'Bayar Sekarang'}</span>
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={processing || reservation.status_reservasi !== 'pending'}
                  onClick={() => void handleSimulateFail()}
                  className="py-2.5 px-4 rounded-md border border-warning/50 text-warning hover:bg-warning-container/40 text-label-md font-semibold transition-colors disabled:opacity-50"
                >
                  Simulasikan Pembayaran Gagal
                </button>
                <button
                  type="button"
                  disabled={processing || reservation.status_reservasi !== 'pending'}
                  onClick={() => setConfirmCancelOpen(true)}
                  className="py-2.5 px-4 rounded-md border border-error/40 text-error hover:bg-error-container/50 text-label-md font-semibold transition-colors disabled:opacity-50"
                >
                  Batalkan Reservasi
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Leave Checkout Confirmation Modal */}
      {confirmLeaveOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="leave-checkout-modal-title"
          onClick={() => setConfirmLeaveOpen(false)}
        >
          <div
            className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant max-w-md w-full p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-warning-container text-on-warning-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[22px]">warning</span>
              </div>
              <div className="space-y-1">
                <h3
                  id="leave-checkout-modal-title"
                  className="text-title-lg font-bold text-light-on-surface"
                >
                  Keluar dari Halaman Pembayaran?
                </h3>
                <p className="text-body-md text-light-on-surface-variant leading-relaxed">
                  Pembayaran untuk reservasi <strong>#{reservation.id}</strong> belum selesai.
                  Reservasi akan tetap tersimpan dengan status <strong>pending</strong> di Riwayat
                  Reservasi Anda.
                </p>
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => navigate({ name: 'my-reservations' })}
                className="px-4 py-2 rounded-md border border-light-outline-variant hover:bg-light-surface-container-low text-label-lg font-semibold text-light-on-surface transition-colors"
              >
                Keluar Halaman
              </button>
              <button
                type="button"
                onClick={() => setConfirmLeaveOpen(false)}
                className="px-4 py-2 rounded-md bg-light-primary hover:bg-light-on-primary-container text-light-on-primary text-label-lg font-semibold transition-colors"
              >
                Lanjutkan Pembayaran
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Modal */}
      {confirmCancelOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/60 p-4">
          <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-title-lg font-bold text-light-on-surface">
              Batalkan Reservasi Ini?
            </h3>
            <p className="text-body-md text-light-on-surface-variant">
              Reservasi <strong>#{reservation.id}</strong> akan dibatalkan dan{' '}
              <strong>{reservation.kuantitas} kuota kursi</strong> akan dikembalikan ke paket
              wisata.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={processing}
                onClick={() => setConfirmCancelOpen(false)}
                className="px-4 py-2 rounded-md border border-light-outline-variant text-label-lg font-semibold disabled:opacity-50"
              >
                Kembali
              </button>
              <button
                type="button"
                disabled={processing}
                onClick={() => void handleCancelConfirm()}
                className="px-4 py-2 rounded-md bg-error text-on-error text-label-lg font-semibold disabled:opacity-50"
              >
                {processing ? 'Membatalkan...' : 'Ya, Batalkan'}
              </button>
            </div>
          </div>
        </div>
      )}

      <PublicFooter />
    </div>
  );
};