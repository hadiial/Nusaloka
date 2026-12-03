import React, { useState } from 'react';
import { PublicFooter } from '../../components/PublicFooter';
import { PublicNavbar } from '../../components/PublicNavbar';
import { SafeImage } from '../../components/SafeImage';
import { useApp } from '../../context/AppContext';
import {
  formatDateRangeId,
  formatRupiah,
  formatShortDuration,
} from '../../utils/formatters';

interface DestinationDetailPageProps {
  destinationId: string;
}

export const DestinationDetailPage: React.FC<DestinationDetailPageProps> = ({
  destinationId,
}) => {
  const {
    getDestination,
    getCity,
    getCategory,
    getFacility,
    getGuide,
    packages,
    navigate,
  } = useApp();

  const dest = getDestination(destinationId);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  if (!dest) {
    return (
      <div className="min-h-screen flex flex-col bg-light-surface">
        <PublicNavbar />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
          <span className="material-symbols-outlined text-5xl text-light-outline">
            wrong_location
          </span>
          <h1 className="text-headline-md font-bold">Destinasi Tidak Ditemukan</h1>
          <button
            type="button"
            onClick={() => navigate({ name: 'destinations' })}
            className="px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary text-label-lg font-semibold"
          >
            Kembali ke Katalog
          </button>
        </div>
        <PublicFooter />
      </div>
    );
  }

  const city = getCity(dest.cityId);
  const category = getCategory(dest.categoryId);
  const photos = dest.photos;
  const activePhoto = photos[activePhotoIndex] ?? photos[0];

  const itineraryMatches = packages.filter((p) =>
    p.itinerary.some((stop) => stop.destinationId === dest.id),
  );
  const relatedPackages =
    itineraryMatches.length > 0
      ? itineraryMatches
      : packages.filter((p) => p.cityId === dest.cityId);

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
            onClick={() => navigate({ name: 'destinations' })}
            className="hover:text-light-primary"
          >
            Destinasi
          </button>
          <span>/</span>
          <span className="text-light-on-surface font-semibold">{dest.name}</span>
        </nav>

        {/* Photo Gallery */}
        <section className="space-y-3">
          <div className="relative aspect-[16/9] max-h-[480px] w-full rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
            <SafeImage
              src={activePhoto?.url}
              alt={activePhoto?.caption || dest.name}
              className="w-full h-full object-cover"
            />
            {activePhoto?.caption && (
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent p-4 sm:p-6">
                <p className="text-body-md sm:text-body-lg text-white font-medium">
                  {activePhoto.caption}
                </p>
              </div>
            )}
          </div>

          {photos.length > 1 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {photos.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setActivePhotoIndex(idx)}
                  className={`group relative aspect-[16/10] rounded-lg overflow-hidden border-2 transition-all text-left ${
                    idx === activePhotoIndex
                      ? 'border-light-primary ring-2 ring-light-primary/30'
                      : 'border-light-outline-variant opacity-80 hover:opacity-100'
                  }`}
                >
                  <SafeImage
                    src={photo.url}
                    alt={photo.caption}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-slate-950/65 px-2.5 py-1.5">
                    <p className="text-[11px] text-white line-clamp-1">{photo.caption}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Main Detail Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Content */}
          <div className="lg:col-span-8 space-y-8">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="px-3 py-1 rounded-md bg-light-primary-container text-light-on-primary-container text-label-md font-semibold">
                  {category?.name}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-light-secondary-container text-light-on-secondary-container text-label-md font-semibold tabular-nums">
                  <span className="material-symbols-outlined text-[16px] text-light-secondary filled">
                    star
                  </span>
                  {dest.rating.toFixed(1)} ({dest.reviewCount} ulasan)
                </span>
              </div>
              <h1 className="text-headline-lg-mobile sm:text-headline-lg text-light-on-surface font-extrabold">
                {dest.name}
              </h1>
              <p className="text-body-lg text-light-on-surface-variant flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[20px] text-light-primary">
                  location_on
                </span>
                <span>
                  {city?.name}, {city?.province}
                </span>
              </p>
            </div>

            <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 space-y-3">
              <h2 className="text-title-lg font-bold text-light-on-surface">Tentang Destinasi</h2>
              <p className="text-body-lg text-light-on-surface-variant leading-relaxed">
                {dest.description}
              </p>
            </div>

            <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 space-y-4">
              <h2 className="text-title-lg font-bold text-light-on-surface">Fasilitas Tersedia</h2>
              {dest.facilityIds.length === 0 ? (
                <p className="text-body-md text-light-outline">Belum ada data fasilitas tercatat.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {dest.facilityIds.map((fid) => {
                    const fac = getFacility(fid);
                    if (!fac) return null;
                    return (
                      <div
                        key={fac.id}
                        className="flex items-center gap-3 p-3 rounded-md bg-light-surface-container-low border border-light-outline-variant/60"
                      >
                        <div className="w-9 h-9 rounded-md bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-[20px]">{fac.icon}</span>
                        </div>
                        <span className="text-body-md font-medium text-light-on-surface">
                          {fac.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right Info Card */}
          <aside className="lg:col-span-4 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 space-y-5 sticky top-24 shadow-xs">
            <div className="pb-4 border-b border-light-outline-variant">
              <span className="block text-label-md text-light-outline uppercase tracking-wide">
                Harga Tiket Masuk (HTM)
              </span>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-headline-md font-extrabold text-light-primary tabular-nums">
                  {formatRupiah(dest.htm)}
                </span>
                <span className="text-body-md text-light-outline">/ orang</span>
              </div>
            </div>

            <div className="space-y-4 text-body-md">
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-[20px] text-light-primary mt-0.5 shrink-0">
                  pin_drop
                </span>
                <div>
                  <span className="block text-label-md text-light-outline font-semibold">
                    Alamat Lengkap
                  </span>
                  <p className="text-light-on-surface mt-0.5">{dest.address}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-[20px] text-light-primary mt-0.5 shrink-0">
                  schedule
                </span>
                <div>
                  <span className="block text-label-md text-light-outline font-semibold">
                    Jam Operasional
                  </span>
                  <p className="text-light-on-surface mt-0.5">{dest.openHours}</p>
                </div>
              </div>
            </div>

            <a
              href={dest.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 rounded-md border border-light-primary text-light-primary hover:bg-light-primary-container/50 text-label-lg font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span className="material-symbols-outlined text-[19px]">map</span>
              <span>Buka di Google Maps</span>
            </a>
          </aside>
        </section>

        {/* Tersedia dalam Paket Wisata */}
        <section className="pt-4 border-t border-light-outline-variant space-y-5">
          <div>
            <h2 className="text-headline-sm font-bold text-light-on-surface">
              Tersedia dalam Paket Wisata
            </h2>
            <p className="text-body-md text-light-on-surface-variant mt-1">
              Pilih paket tur terkurasi yang mencakup kunjungan ke {dest.name}.
            </p>
          </div>

          {relatedPackages.length === 0 ? (
            <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-6 text-center text-body-md text-light-outline">
              Belum ada paket wisata aktif yang mencakup destinasi ini.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {relatedPackages.map((pkg) => {
                const guide = getGuide(pkg.guideId);
                const shortDuration = formatShortDuration(pkg.durationLabel);
                const isFull = pkg.remainingQuota === 0;
                const isLowQuota = pkg.remainingQuota > 0 && pkg.remainingQuota <= 5;

                const statusLabel = isFull
                  ? 'Penuh'
                  : isLowQuota
                    ? `Sisa ${pkg.remainingQuota} Kuota`
                    : 'Tersedia';

                const statusPillClass = isFull
                  ? 'bg-error-container text-on-error-container'
                  : isLowQuota
                    ? 'bg-warning-container text-on-warning-container'
                    : 'bg-success-container text-on-success-container';

                return (
                  <article
                    key={pkg.id}
                    className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-6 flex flex-col justify-between gap-5 hover:shadow-md transition-shadow"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container text-label-md font-semibold">
                          {shortDuration} · {pkg.tripTag ?? city?.name ?? 'Nusantara'}
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-label-md font-semibold whitespace-nowrap tabular-nums ${statusPillClass}`}
                        >
                          {statusLabel}
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        <h3 className="text-title-lg font-bold text-light-on-surface leading-snug">
                          {pkg.title}
                        </h3>
                        <div className="space-y-1.5 text-body-md text-light-on-surface-variant">
                          <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-[17px] text-light-primary shrink-0">
                              person
                            </span>
                            <span>
                              Pemandu:{' '}
                              <strong className="font-semibold text-light-on-surface">
                                {guide?.name ?? 'Pemandu Lokal'}
                              </strong>
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-[17px] text-light-primary shrink-0">
                              calendar_month
                            </span>
                            <span className="tabular-nums">
                              {formatDateRangeId(pkg.startDate, pkg.endDate)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-light-outline-variant flex items-center justify-between gap-3">
                      <div>
                        <span className="block text-label-md text-light-outline">
                          Harga per orang
                        </span>
                        <span className="text-title-lg font-extrabold text-light-primary tabular-nums">
                          {formatRupiah(pkg.pricePerPerson)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate({ name: 'package-detail', id: pkg.id })}
                        className="px-5 py-2.5 rounded-lg bg-light-secondary hover:bg-amber-400 text-light-on-secondary text-label-lg font-bold transition-colors whitespace-nowrap shadow-xs"
                      >
                        Lihat Paket
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <PublicFooter />
    </div>
  );
};
