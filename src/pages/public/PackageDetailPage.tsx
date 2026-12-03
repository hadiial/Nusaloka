import React, { useState } from 'react';
import { PublicFooter } from '../../components/PublicFooter';
import { PublicNavbar } from '../../components/PublicNavbar';
import { SafeImage } from '../../components/SafeImage';
import { useApp } from '../../context/AppContext';
import { formatDateId, formatRupiah, getInitials } from '../../utils/formatters';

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

  const [visitDate, setVisitDate] = useState(pkg?.startDate ?? '');
  const [peopleCount, setPeopleCount] = useState(1);
  const [notes, setNotes] = useState('');
  const [submitError, setSubmitError] = useState('');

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

  const city = getCity(pkg.cityId);
  const guide = getGuide(pkg.guideId);
  const exceedsQuota = peopleCount > pkg.remainingQuota;
  const isSoldOut = pkg.remainingQuota === 0;
  const estimatedTotal = pkg.pricePerPerson * Math.max(1, peopleCount);

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    if (!currentUser) {
      openAuthModal({ name: 'package-detail', id: pkg.id });
      return;
    }
    if (exceedsQuota || isSoldOut) {
      setSubmitError(
        `Jumlah peserta melebihi sisa kuota tersedia (${pkg.remainingQuota} kursi).`,
      );
      return;
    }
    const res = createReservation({
      packageId: pkg.id,
      visitDate: visitDate || pkg.startDate,
      peopleCount,
      notes,
    });
    if (!res.ok || !res.reservation) {
      setSubmitError(res.error ?? 'Gagal membuat reservasi.');
      return;
    }
    navigate({ name: 'checkout', reservationId: res.reservation.id });
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      <PublicNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Breadcrumb */}
        <nav className="flex flex-wrap items-center gap-2 text-label-md text-light-outline">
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
          <span className="text-light-on-surface font-semibold">{pkg.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Content */}
          <div className="lg:col-span-8 space-y-8">
            {/* Hero Image */}
            <div className="relative aspect-[16/9] rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
              <SafeImage src={pkg.coverUrl} alt={pkg.title} className="w-full h-full object-cover" />
              <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-md bg-slate-900/80 text-white text-label-md font-semibold">
                  {pkg.durationLabel}
                </span>
                <span className="px-3 py-1 rounded-md bg-light-primary text-light-on-primary text-label-md font-semibold">
                  {city?.name}, {city?.province}
                </span>
              </div>
            </div>

            {/* Title & Description */}
            <div className="space-y-3">
              <h1 className="text-headline-lg-mobile sm:text-headline-lg font-extrabold text-light-on-surface">
                {pkg.title}
              </h1>
              <p className="text-title-md text-light-on-surface-variant">{pkg.subtitle}</p>
              <div className="flex flex-wrap items-center gap-4 pt-1 text-body-md text-light-on-surface-variant">
                <span className="inline-flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px] text-light-primary">
                    date_range
                  </span>
                  <span>
                    Periode: <strong>{formatDateId(pkg.startDate)}</strong> –{' '}
                    <strong>{formatDateId(pkg.endDate)}</strong>
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px] text-light-primary">
                    groups
                  </span>
                  <span className="tabular-nums">
                    Kuota Total: <strong>{pkg.totalQuota} peserta</strong>
                  </span>
                </span>
              </div>
              <p className="text-body-lg text-light-on-surface-variant leading-relaxed pt-2">
                {pkg.description}
              </p>
            </div>

            {/* Tour Guide Card */}
            {guide && (
              <section className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 space-y-4">
                <h2 className="text-title-lg font-bold text-light-on-surface">
                  Tour Guide Pemandu
                </h2>
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-light-primary-container text-light-on-primary-container font-bold text-title-lg flex items-center justify-center shrink-0">
                    {getInitials(guide.name)}
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-title-md font-bold text-light-on-surface">{guide.name}</h3>
                      <span className="px-2.5 py-0.5 rounded bg-light-tertiary-container text-light-on-tertiary-container text-label-sm font-semibold">
                        {guide.experienceYears} Tahun Pengalaman
                      </span>
                    </div>
                    <p className="text-label-md text-light-primary font-semibold">
                      {guide.specialty} • Bahasa: {guide.languages}
                    </p>
                    <p className="text-body-md text-light-on-surface-variant">{guide.bio}</p>
                    <div className="flex flex-wrap gap-4 pt-1 text-label-md text-light-outline">
                      <span className="inline-flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px]">call</span>
                        {guide.phone}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px]">mail</span>
                        {guide.email}
                      </span>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Inclusions & Exclusions */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-5 space-y-3">
                <h3 className="text-title-md font-bold text-light-on-surface flex items-center gap-2">
                  <span className="material-symbols-outlined text-[20px] text-success">
                    check_circle
                  </span>
                  <span>Termasuk dalam Paket</span>
                </h3>
                <ul className="space-y-2 text-body-md text-light-on-surface-variant">
                  {pkg.inclusions.map((inc, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="material-symbols-outlined text-[17px] text-success mt-0.5 shrink-0">
                        check
                      </span>
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-5 space-y-3">
                <h3 className="text-title-md font-bold text-light-on-surface flex items-center gap-2">
                  <span className="material-symbols-outlined text-[20px] text-light-outline">
                    cancel
                  </span>
                  <span>Tidak Termasuk</span>
                </h3>
                <ul className="space-y-2 text-body-md text-light-on-surface-variant">
                  {pkg.exclusions.map((exc, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="material-symbols-outlined text-[17px] text-light-outline mt-0.5 shrink-0">
                        remove
                      </span>
                      <span>{exc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Itinerary Timeline */}
            <section className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-6 space-y-5">
              <div>
                <h2 className="text-headline-sm font-bold text-light-on-surface">
                  Rencana Perjalanan (Itinerary)
                </h2>
                <p className="text-body-md text-light-on-surface-variant mt-1">
                  Urutan destinasi wisata yang akan dikunjungi selama perjalanan berlangsung.
                </p>
              </div>

              <div className="space-y-4">
                {pkg.itinerary.map((stop, idx) => {
                  const dest = getDestination(stop.destinationId);
                  const destCity = dest ? getCity(dest.cityId) : city;
                  const shortProvince =
                    destCity?.province === 'Nusa Tenggara Timur'
                      ? 'NTT'
                      : destCity?.province;
                  const locationLabel = destCity
                    ? `${destCity.name}${shortProvince ? `, ${shortProvince}` : ''}`
                    : 'Nusantara';
                  const stopTitle = stop.spotTitle ?? dest?.name ?? 'Destinasi Wisata';
                  const stopPhoto =
                    stop.photoUrl ??
                    dest?.photos[idx % Math.max(1, dest.photos.length)]?.url ??
                    pkg.coverUrl;

                  return (
                    <div key={idx} className="flex items-stretch gap-4">
                      {/* Left Number & Vertical Line */}
                      <div className="flex flex-col items-center shrink-0 pt-1">
                        <div className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary text-label-md font-bold flex items-center justify-center shrink-0 tabular-nums shadow-xs">
                          {idx + 1}
                        </div>
                        {idx < pkg.itinerary.length - 1 && (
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
                            {stop.dayLabel} · Urutan ke-{idx + 1}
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
                          <p className="text-body-md text-light-on-surface-variant pt-1 leading-relaxed">
                            {stop.activityNote}
                          </p>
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
                  {formatRupiah(pkg.pricePerPerson)}
                </span>
                <span className="text-body-md text-light-outline"> / orang</span>
              </div>
              <span
                className={`px-2.5 py-1 rounded-md text-label-md font-semibold tabular-nums ${
                  isSoldOut
                    ? 'bg-error-container text-on-error-container'
                    : pkg.remainingQuota <= 3
                      ? 'bg-warning-container text-on-warning-container'
                      : 'bg-success-container text-on-success-container'
                }`}
              >
                {isSoldOut ? 'Kuota Habis' : `Sisa ${pkg.remainingQuota} kursi`}
              </span>
            </div>

            <form onSubmit={handleBook} className="space-y-4">
              <div>
                <label className="block text-label-md text-light-on-surface-variant mb-1.5">
                  Tanggal Kunjungan
                </label>
                <input
                  type="date"
                  value={visitDate}
                  min={pkg.startDate}
                  max={pkg.endDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
                <p className="text-[11px] text-light-outline mt-1">
                  Jadwal keberangkatan tersedia: {formatDateId(pkg.startDate)} –{' '}
                  {formatDateId(pkg.endDate)}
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
                        : `Jumlah peserta (${peopleCount}) melebihi sisa kuota tersedia (${pkg.remainingQuota} kursi).`)}
                  </span>
                </div>
              )}

              <div>
                <label className="block text-label-md text-light-on-surface-variant mb-1.5">
                  Catatan Khusus (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Preferensi makanan, kebutuhan khusus, dll."
                  className="w-full px-3.5 py-2 rounded-md border border-light-outline-variant text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>

              {/* Read-only Total */}
              <div className="p-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant space-y-2">
                <div className="flex items-center justify-between text-body-md text-light-on-surface-variant">
                  <span className="tabular-nums">
                    {formatRupiah(pkg.pricePerPerson)} × {peopleCount} peserta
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
              ) : (
                <button
                  type="submit"
                  disabled={exceedsQuota || isSoldOut}
                  className={`w-full py-3 px-4 rounded-md text-label-lg font-semibold transition-colors inline-flex items-center justify-center gap-2 ${
                    exceedsQuota || isSoldOut
                      ? 'bg-light-surface-container text-light-outline cursor-not-allowed'
                      : 'bg-light-primary hover:bg-light-on-primary-container text-light-on-primary'
                  }`}
                >
                  <span className="material-symbols-outlined text-[19px]">confirmation_number</span>
                  <span>Pesan Sekarang</span>
                </button>
              )}
            </form>
          </aside>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
};
