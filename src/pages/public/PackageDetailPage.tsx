import React, { useEffect, useState } from 'react';
import { PublicFooter } from '../../components/PublicFooter';
import { PublicNavbar } from '../../components/PublicNavbar';
import { SafeImage } from '../../components/SafeImage';
import { useApp } from '../../context/AppContext';
import {
  formatDateId,
  formatDurationFromDates,
  formatRupiah,
  getInitials,
  isPackageExpired,
  normalizeCalendarDate,
} from '../../utils/formatters';

interface PackageDetailPageProps {
  packageId: string;
}

export const PackageDetailPage: React.FC<PackageDetailPageProps> = ({ packageId }) => {
  const {
    getPackage,
    getCity,
    getGuide,
    getDestination,
    currentUser,
    openAuthModal,
    createReservation,
    navigate,
  } = useApp();

  const pkg = getPackage(packageId);

  const [visitDate, setVisitDate] = useState(pkg?.tanggal_mulai ?? '');
  const [peopleCount, setPeopleCount] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!pkg) return;
    const minDate = normalizeCalendarDate(pkg.tanggal_mulai);
    const maxDate = normalizeCalendarDate(pkg.tanggal_selesai);
    setVisitDate((prev) => {
      const current = normalizeCalendarDate(prev);
      if (!current || current < minDate || current > maxDate) {
        return minDate;
      }
      return current;
    });
  }, [pkg?.id, pkg?.tanggal_mulai, pkg?.tanggal_selesai]);

  if (!pkg) {
    return (
      <div className="min-h-screen flex flex-col bg-light-surface">
        <PublicNavbar />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
          <span className="material-symbols-outlined text-5xl text-light-outline">luggage</span>
          <h1 className="text-headline-md font-bold">Paket Wisata Tidak Ditemukan</h1>
          <button
            type="button"
            onClick={() => navigate({ name: 'packages' })}
            className="px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary text-label-lg font-semibold"
          >
            Kembali ke Daftar Paket
          </button>
        </div>
        <PublicFooter />
      </div>
    );
  }

  const firstDest = (pkg.destinasi ?? [])[0]
    ? getDestination((pkg.destinasi ?? [])[0].tempat_wisata_id)
    : undefined;
  const city = firstDest ? getCity(firstDest.kota_id) : undefined;
  const guide = getGuide(pkg.tour_guide_id);
  const coverUrl = firstDest?.foto[0]?.url_foto;
  const durationLabel = formatDurationFromDates(pkg.tanggal_mulai, pkg.tanggal_selesai);
  const isExpired = isPackageExpired(pkg.tanggal_selesai);
  const exceedsQuota = peopleCount > pkg.sisa_kuota;
  const isSoldOut = pkg.sisa_kuota === 0;
  const estimatedTotal = pkg.harga_satuan * Math.max(1, peopleCount);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    if (isExpired) {
      setSubmitError('Periode paket wisata ini sudah berakhir dan tidak dapat dipesan lagi.');
      return;
    }
    if (!currentUser) {
      openAuthModal({ name: 'package-detail', id: pkg.id });
      return;
    }
    const minDate = normalizeCalendarDate(pkg.tanggal_mulai);
    const maxDate = normalizeCalendarDate(pkg.tanggal_selesai);
    const selectedDate = normalizeCalendarDate(visitDate || minDate);

    if (!selectedDate || selectedDate < minDate || selectedDate > maxDate) {
      setSubmitError(`Tanggal kunjungan harus berada di antara ${minDate} dan ${maxDate}.`);
      return;
    }

    if (exceedsQuota || isSoldOut) {
      setSubmitError(
        `Jumlah peserta melebihi sisa kuota tersedia (${pkg.sisa_kuota} kursi).`,
      );
      return;
    }
    setSubmitting(true);
    try {
      const res = await createReservation({
        paket_wisata_id: pkg.id,
        tanggal_kunjungan: selectedDate,
        kuantitas: peopleCount,
      });
      if (!res.ok || !res.reservation) {
        setSubmitError(res.error ?? 'Gagal membuat reservasi.');
        return;
      }
      navigate({ name: 'checkout', reservationId: res.reservation.id });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      <PublicNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Breadcrumb + Back Button */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-label-md text-light-outline"
          >
            <button
              type="button"
              onClick={() => navigate({ name: 'home' })}
              className="hover:text-light-primary"
            >
              Beranda
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => navigate({ name: 'packages' })}
              className="hover:text-light-primary"
            >
              Paket Wisata
            </button>
            <span>/</span>
            <span className="text-light-on-surface font-semibold">{pkg.nama_paket}</span>
          </nav>

          <button
            type="button"
            onClick={() => navigate({ name: 'packages' })}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low hover:border-light-primary text-label-md font-semibold text-light-on-surface transition-colors whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            <span>Kembali</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Content */}
          <div className="lg:col-span-8 space-y-8">
            {/* Hero Image */}
            <div className="relative aspect-[16/9] rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
              <SafeImage src={coverUrl} alt={pkg.nama_paket} className="w-full h-full object-cover" />
              <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-md bg-slate-900/80 text-white text-label-md font-semibold">
                  {durationLabel}
                </span>
                <span className="px-3 py-1 rounded-md bg-light-primary text-light-on-primary text-label-md font-semibold">
                  {city?.nama_kota ?? 'Nusantara'}
                </span>
                {isExpired && (
                  <span className="px-3 py-1 rounded-md bg-error text-white text-label-md font-semibold inline-flex items-center gap-1">
                    <span className="material-symbols-outlined text-[15px]">event_busy</span>
                    <span>Periode Berakhir</span>
                  </span>
                )}
              </div>
            </div>

            {/* Title & Description */}
            <div className="space-y-3">
              <h1 className="text-headline-lg-mobile sm:text-headline-lg font-extrabold text-light-on-surface">
                {pkg.nama_paket}
              </h1>
              <div className="flex flex-wrap items-center gap-4 pt-1 text-body-md text-light-on-surface-variant">
                <span className="inline-flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px] text-light-primary">
                    date_range
                  </span>
                  <span>
                    Periode: <strong>{formatDateId(pkg.tanggal_mulai)}</strong> –{' '}
                    <strong>{formatDateId(pkg.tanggal_selesai)}</strong>
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px] text-light-primary">
                    groups
                  </span>
                  <span className="tabular-nums">
                    Kuota Total: <strong>{pkg.kuota_total} peserta</strong>
                  </span>
                </span>
              </div>
              {pkg.deskripsi && (
                <p className="text-body-lg text-light-on-surface-variant leading-relaxed pt-2">
                  {pkg.deskripsi}
                </p>
              )}
            </div>

            {/* Tour Guide Card */}
            {guide && (
              <section className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 space-y-4">
                <h2 className="text-title-lg font-bold text-light-on-surface">
                  Tour Guide Pemandu
                </h2>
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-light-primary-container text-light-on-primary-container font-bold text-title-lg flex items-center justify-center shrink-0">
                    {getInitials(guide.nama)}
                  </div>
                  <div className="flex-1 space-y-1">
                    <h3 className="text-title-md font-bold text-light-on-surface">{guide.nama}</h3>
                    {guide.kontak && (
                      <div className="flex flex-wrap gap-4 pt-1 text-label-md text-light-outline">
                        <span className="inline-flex items-center gap-1">
                          <span className="material-symbols-outlined text-[16px]">call</span>
                          {guide.kontak}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* Itinerary Timeline (paket_wisata_destinasi) */}
            <section className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-6 space-y-5">
              <div>
                <h2 className="text-headline-sm font-bold text-light-on-surface">
                  Rencana Perjalanan (Urutan Destinasi)
                </h2>
                <p className="text-body-md text-light-on-surface-variant mt-1">
                  Urutan destinasi wisata yang akan dikunjungi selama perjalanan berlangsung.
                </p>
              </div>

              <div className="space-y-4">
                {(pkg.destinasi ?? []).map((stop, idx) => {
                  const dest = getDestination(stop.tempat_wisata_id);
                  const destCity = dest ? getCity(dest.kota_id) : city;
                  const locationLabel = destCity?.nama_kota ?? 'Nusantara';
                  const stopTitle = dest?.nama ?? `Destinasi #${stop.tempat_wisata_id}`;
                  const stopPhoto = dest?.foto[0]?.url_foto ?? coverUrl;

                  return (
                    <div key={`${stop.tempat_wisata_id}-${idx}`} className="flex items-stretch gap-4">
                      {/* Left Number & Vertical Line */}
                      <div className="flex flex-col items-center shrink-0 pt-1">
                        <div className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary text-label-md font-bold flex items-center justify-center shrink-0 tabular-nums shadow-xs">
                          {stop.urutan}
                        </div>
                        {idx < (pkg.destinasi ?? []).length - 1 && (
                          <div className="w-px flex-1 min-h-[2rem] bg-light-outline-variant my-2" />
                        )}
                      </div>

                      {/* Right Stop Card */}
                      <div className="flex-1 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-start hover:border-light-primary/40 transition-colors">
                        <button
                          type="button"
                          onClick={() =>
                            dest && navigate({ name: 'destination-detail', id: dest.id })
                          }
                          disabled={!dest}
                          className="w-full sm:w-36 aspect-[16/10] sm:h-24 rounded-lg overflow-hidden bg-light-surface-container-low shrink-0 text-left disabled:cursor-default"
                        >
                          <SafeImage
                            src={stopPhoto}
                            alt={stopTitle}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                          />
                        </button>

                        <div className="min-w-0 flex-1 space-y-1">
                          <p className="text-label-md font-semibold text-light-primary">
                            Destinasi ke-{stop.urutan}
                          </p>
                          {dest ? (
                            <button
                              type="button"
                              onClick={() => navigate({ name: 'destination-detail', id: dest.id })}
                              className="block text-left text-title-md font-bold text-light-on-surface hover:text-light-primary transition-colors leading-snug"
                            >
                              {stopTitle}
                            </button>
                          ) : (
                            <h3 className="text-title-md font-bold text-light-on-surface leading-snug">
                              {stopTitle}
                            </h3>
                          )}
                          <p className="inline-flex items-center gap-1 text-label-md text-light-primary font-medium">
                            <span className="material-symbols-outlined text-[15px] shrink-0">
                              location_on
                            </span>
                            <span>{locationLabel}</span>
                          </p>
                          {dest?.deskripsi && (
                            <p className="text-body-md text-light-on-surface-variant pt-1 leading-relaxed line-clamp-2">
                              {dest.deskripsi}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right Sticky Booking Form */}
          <aside className="lg:col-span-4 bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-6 shadow-sm sticky top-24 space-y-5">
            <div className="pb-4 border-b border-light-outline-variant flex items-baseline justify-between gap-2">
              <div>
                <span className="block text-label-md text-light-outline">Harga Paket</span>
                <span className="text-headline-md font-extrabold text-light-primary tabular-nums">
                  {formatRupiah(pkg.harga_satuan)}
                </span>
                <span className="text-body-md text-light-outline"> / orang</span>
              </div>
              <span
                className={`px-2.5 py-1 rounded-md text-label-md font-semibold tabular-nums ${
                  isExpired || isSoldOut
                    ? 'bg-error-container text-on-error-container'
                    : pkg.sisa_kuota <= 3
                      ? 'bg-warning-container text-on-warning-container'
                      : 'bg-success-container text-on-success-container'
                }`}
              >
                {isExpired
                  ? 'Periode Berakhir'
                  : isSoldOut
                    ? 'Kuota Habis'
                    : `Sisa ${pkg.sisa_kuota} kursi`}
              </span>
            </div>

            {isExpired ? (
              <div className="space-y-4">
                <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-error-container text-on-error-container text-body-md">
                  <span className="material-symbols-outlined text-[20px] mt-0.5 shrink-0">
                    event_busy
                  </span>
                  <div className="space-y-1">
                    <p className="font-bold">Periode Paket Wisata Sudah Berakhir</p>
                    <p>
                      Paket ini berakhir pada <strong>{formatDateId(pkg.tanggal_selesai)}</strong>{' '}
                      sehingga tidak lagi tersedia di katalog publik dan tidak dapat dipesan.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'packages' })}
                  className="w-full py-3 px-4 rounded-md bg-light-primary hover:bg-light-on-primary-container text-light-on-primary text-label-lg font-semibold transition-colors inline-flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-[19px]">explore</span>
                  <span>Lihat Paket Wisata Aktif</span>
                </button>
              </div>
            ) : (
            <form onSubmit={handleBook} className="space-y-4">
              <div>
                <label className="block text-label-md text-light-on-surface-variant mb-1.5">
                  Tanggal Kunjungan
                </label>
                <input
                  type="date"
                  value={visitDate}
                  min={pkg.tanggal_mulai}
                  max={pkg.tanggal_selesai}
                  required
                  onChange={(e) => {
                    setVisitDate(e.target.value);
                    setSubmitError('');
                  }}
                  className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
                <p className="text-[11px] text-light-outline mt-1">
                  Jadwal keberangkatan tersedia: {formatDateId(pkg.tanggal_mulai)} –{' '}
                  {formatDateId(pkg.tanggal_selesai)}
                </p>
              </div>

              <div>
                <label className="block text-label-md text-light-on-surface-variant mb-1.5">
                  Jumlah Peserta
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPeopleCount((c) => Math.max(1, c - 1))}
                    className="w-10 h-10 rounded-md border border-light-outline-variant hover:bg-light-surface-container-low flex items-center justify-center text-title-md font-bold"
                    aria-label="Kurangi peserta"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min={1}
                    value={peopleCount}
                    onChange={(e) => setPeopleCount(Math.max(1, Number(e.target.value) || 1))}
                    className="flex-1 text-center py-2 rounded-md border border-light-outline-variant text-title-md font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setPeopleCount((c) => c + 1)}
                    className="w-10 h-10 rounded-md border border-light-outline-variant hover:bg-light-surface-container-low flex items-center justify-center text-title-md font-bold"
                    aria-label="Tambah peserta"
                  >
                    +
                  </button>
                </div>
              </div>

              {(exceedsQuota || isSoldOut || submitError) && (
                <div className="flex items-start gap-2.5 p-3 rounded-md bg-error-container text-on-error-container text-body-md">
                  <span className="material-symbols-outlined text-[18px] mt-0.5 shrink-0">
                    warning
                  </span>
                  <span>
                    {submitError ||
                      (isSoldOut
                        ? 'Maaf, seluruh kuota paket ini sudah penuh.'
                        : `Jumlah peserta (${peopleCount}) melebihi sisa kuota tersedia (${pkg.sisa_kuota} kursi).`)}
                  </span>
                </div>
              )}

              {/* Read-only Total */}
              <div className="p-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant space-y-2">
                <div className="flex items-center justify-between text-body-md text-light-on-surface-variant">
                  <span className="tabular-nums">
                    {formatRupiah(pkg.harga_satuan)} × {peopleCount} peserta
                  </span>
                  <span className="tabular-nums font-semibold">{formatRupiah(estimatedTotal)}</span>
                </div>
                <div className="pt-2 border-t border-light-outline-variant flex items-center justify-between">
                  <span className="text-label-lg font-bold text-light-on-surface">
                    Total Estimasi
                  </span>
                  <span className="text-title-lg font-extrabold text-light-primary tabular-nums">
                    {formatRupiah(estimatedTotal)}
                  </span>
                </div>
              </div>

              {!currentUser ? (
                <button
                  type="button"
                  onClick={() => openAuthModal({ name: 'package-detail', id: pkg.id })}
                  className="w-full py-3 px-4 rounded-md bg-light-primary hover:bg-light-on-primary-container text-light-on-primary text-label-lg font-semibold transition-colors inline-flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-[19px]">login</span>
                  <span>Login untuk Memesan</span>
                </button>
              ) : currentUser.role === 'pengelola' ? (
                <div className="p-3.5 rounded-md bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface-variant flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-[19px] text-light-primary mt-0.5 shrink-0">
                    info
                  </span>
                  <span>
                    Akun Pengelola tidak dapat memesan paket wisata. Masuk dengan akun Wisatawan
                    untuk melakukan reservasi.
                  </span>
                </div>
              ) : (
                <button
                  type="submit"
                  disabled={exceedsQuota || isSoldOut || submitting}
                  className={`w-full py-3 px-4 rounded-md text-label-lg font-semibold transition-colors inline-flex items-center justify-center gap-2 ${
                    exceedsQuota || isSoldOut || submitting
                      ? 'bg-light-surface-container text-light-outline cursor-not-allowed'
                      : 'bg-light-primary hover:bg-light-on-primary-container text-light-on-primary'
                  }`}
                >
                  <span className="material-symbols-outlined text-[19px]">confirmation_number</span>
                  <span>{submitting ? 'Memproses...' : 'Pesan Sekarang'}</span>
                </button>
              )}
            </form>
            )}
          </aside>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
};