import React, { useEffect, useState } from 'react';
import { DestinationPhotoModal } from '../../components/DestinationPhotoModal';
import { PublicFooter } from '../../components/PublicFooter';
import { PublicNavbar } from '../../components/PublicNavbar';
import { SafeImage } from '../../components/SafeImage';
import { useApp } from '../../context/AppContext';
import {
  formatDateRangeId,
  formatRupiah,
  formatShortDurationFromDates,
  isPackageExpired,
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
  const [photoModalOpen, setPhotoModalOpen] = useState(false);

  const photos = dest?.foto ?? [];
  const totalPhotos = photos.length;
  const safeIndex = totalPhotos > 0 ? Math.min(activePhotoIndex, totalPhotos - 1) : 0;
  const activePhoto = photos[safeIndex] ?? photos[0];

  useEffect(() => {
    setActivePhotoIndex(0);
    setPhotoModalOpen(false);
  }, [destinationId]);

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

  const city = getCity(dest.kota_id);
  const category = getCategory(dest.kategori_id);

  const handlePrevPhoto = () => {
    if (totalPhotos <= 1) return;
    setActivePhotoIndex((prev) => (prev <= 0 ? totalPhotos - 1 : prev - 1));
  };

  const handleNextPhoto = () => {
    if (totalPhotos <= 1) return;
    setActivePhotoIndex((prev) => (prev >= totalPhotos - 1 ? 0 : prev + 1));
  };

  const itineraryMatches = packages.filter(
    (p) =>
      !isPackageExpired(p.tanggal_selesai) &&
      (p.destinasi ?? []).some((stop) => stop.tempat_wisata_id === dest.id),
  );
  const relatedPackages = itineraryMatches;

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      <PublicNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-7">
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
              onClick={() => navigate({ name: 'destinations' })}
              className="hover:text-light-primary"
            >
              Destinasi
            </button>
            <span>/</span>
            <span className="text-light-on-surface font-semibold">{dest.nama}</span>
          </nav>

          <button
            type="button"
            onClick={() => navigate({ name: 'destinations' })}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low hover:border-light-primary text-label-md font-semibold text-light-on-surface transition-colors whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            <span>Kembali</span>
          </button>
        </div>

        {/* Photo Carousel + Compact Header */}
        <section className="space-y-4">
          <div className="relative aspect-[16/9] sm:aspect-[21/9] max-h-[380px] w-full rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container-low group">
            <button
              type="button"
              onClick={() => totalPhotos > 0 && setPhotoModalOpen(true)}
              aria-label="Perbesar foto destinasi"
              className="block w-full h-full text-left cursor-zoom-in"
            >
              <SafeImage
                src={activePhoto?.url_foto}
                alt={activePhoto?.keterangan || dest.nama}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.01]"
              />
            </button>

            {totalPhotos > 0 && (
              <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
                {totalPhotos > 1 && (
                  <span className="px-2.5 py-1 rounded-full bg-slate-950/70 text-white text-label-sm font-semibold tabular-nums">
                    {safeIndex + 1} / {totalPhotos}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setPhotoModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/75 hover:bg-slate-950/90 text-white text-label-sm font-semibold shadow-sm backdrop-blur-xs transition-colors cursor-pointer"
                  aria-label="Tampilkan foto penuh tanpa terpotong"
                >
                  <span className="material-symbols-outlined text-[16px]">fullscreen</span>
                  <span>Lihat Penuh</span>
                </button>
              </div>
            )}

            {totalPhotos > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrevPhoto}
                  aria-label="Foto sebelumnya"
                  className="hidden sm:flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-lowest/90 hover:bg-light-surface-container-lowest text-light-on-surface shadow-md transition-colors absolute left-3 top-1/2 -translate-y-1/2 z-10 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">chevron_left</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextPhoto}
                  aria-label="Foto berikutnya"
                  className="hidden sm:flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-lowest/90 hover:bg-light-surface-container-lowest text-light-on-surface shadow-md transition-colors absolute right-3 top-1/2 -translate-y-1/2 z-10 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">chevron_right</span>
                </button>
              </>
            )}

            <div
              className={`pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent px-4 sm:px-6 ${
                totalPhotos > 1 ? 'pt-8 pb-8' : 'pt-6 pb-4'
              }`}
            >
              {activePhoto?.keterangan && (
                <p className="text-body-md text-white font-medium text-center sm:text-left">
                  {activePhoto.keterangan}
                </p>
              )}
            </div>

            {totalPhotos > 1 && (
              <div
                className="absolute inset-x-0 bottom-2.5 z-10 flex items-center justify-center gap-1.5"
                role="tablist"
                aria-label="Indikator foto destinasi"
              >
                {photos.map((photo, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <button
                      key={photo.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Tampilkan foto ke-${idx + 1}`}
                      onClick={() => setActivePhotoIndex(idx)}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        isActive
                          ? 'w-5 bg-white shadow-xs'
                          : 'w-2 bg-white/55 hover:bg-white/80'
                      }`}
                    />
                  );
                })}
              </div>
            )}
          </div>

          {/* Destination Title & Badges */}
          <div className="space-y-2.5 pt-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-3 py-1 rounded-md bg-light-primary-container text-light-on-primary-container text-label-md font-semibold">
                {category?.nama_kategori}
              </span>
              {dest.rating !== null && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-light-secondary-container text-light-on-secondary-container text-label-md font-semibold tabular-nums">
                  <span className="material-symbols-outlined text-[16px] text-light-secondary filled">
                    star
                  </span>
                  {dest.rating.toFixed(1)}
                </span>
              )}
            </div>
            <h1 className="text-headline-lg-mobile sm:text-headline-lg text-light-on-surface font-extrabold">
              {dest.nama}
            </h1>
            <p className="text-body-lg text-light-on-surface-variant flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[20px] text-light-primary">
                location_on
              </span>
              <span>{city?.nama_kota ?? 'Nusantara'}</span>
            </p>
          </div>
        </section>

        {/* Main Detail Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Content */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 space-y-3">
              <h2 className="text-title-lg font-bold text-light-on-surface">Tentang Destinasi</h2>
              <p className="text-body-lg text-light-on-surface-variant leading-relaxed">
                {dest.deskripsi || 'Belum ada deskripsi destinasi.'}
              </p>
            </div>

            <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 space-y-4">
              <h2 className="text-title-lg font-bold text-light-on-surface">Fasilitas Tersedia</h2>
              {(dest.fasilitas_ids ?? []).length === 0 ? (
                <p className="text-body-md text-light-outline">Belum ada data fasilitas tercatat.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(dest.fasilitas_ids ?? []).map((fid) => {
                    const fac = getFacility(fid);
                    if (!fac) return null;
                    return (
                      <div
                        key={fac.id}
                        className="flex items-center gap-3 p-3 rounded-md bg-light-surface-container-low border border-light-outline-variant/60"
                      >
                        <div className="w-9 h-9 rounded-md bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-[20px]">check_circle</span>
                        </div>
                        <span className="text-body-md font-medium text-light-on-surface">
                          {fac.nama_fasilitas}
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
                  <p className="text-light-on-surface mt-0.5">{dest.alamat}</p>
                </div>
              </div>
            </div>

            {dest.link_gmaps && (
              <a
                href={dest.link_gmaps}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 rounded-md border border-light-primary text-light-primary hover:bg-light-primary-container/50 text-label-lg font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span className="material-symbols-outlined text-[19px]">map</span>
                <span>Buka di Google Maps</span>
              </a>
            )}
          </aside>
        </section>

        {/* Tersedia dalam Paket Wisata */}
        <section className="pt-4 border-t border-light-outline-variant space-y-5">
          <div>
            <h2 className="text-headline-sm font-bold text-light-on-surface">
              Tersedia dalam Paket Wisata
            </h2>
            <p className="text-body-md text-light-on-surface-variant mt-1">
              Pilih paket tur terkurasi yang mencakup kunjungan ke {dest.nama}.
            </p>
          </div>

          {relatedPackages.length === 0 ? (
            <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-6 text-center text-body-md text-light-outline">
              Belum ada paket wisata aktif yang mencakup destinasi ini.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {relatedPackages.map((pkg) => {
                const guide = getGuide(pkg.tour_guide_id);
                const shortDuration = formatShortDurationFromDates(
                  pkg.tanggal_mulai,
                  pkg.tanggal_selesai,
                );
                const isFull = pkg.sisa_kuota === 0;
                const isLowQuota = pkg.sisa_kuota > 0 && pkg.sisa_kuota <= 5;

                const statusLabel = isFull
                  ? 'Penuh'
                  : isLowQuota
                    ? `Sisa ${pkg.sisa_kuota} Kuota`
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
                          {shortDuration} · {city?.nama_kota ?? 'Nusantara'}
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-label-md font-semibold whitespace-nowrap tabular-nums ${statusPillClass}`}
                        >
                          {statusLabel}
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        <h3 className="text-title-lg font-bold text-light-on-surface leading-snug">
                          {pkg.nama_paket}
                        </h3>
                        <div className="space-y-1.5 text-body-md text-light-on-surface-variant">
                          <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-[17px] text-light-primary shrink-0">
                              person
                            </span>
                            <span>
                              Pemandu:{' '}
                              <strong className="font-semibold text-light-on-surface">
                                {guide?.nama ?? 'Pemandu Lokal'}
                              </strong>
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-[17px] text-light-primary shrink-0">
                              calendar_month
                            </span>
                            <span className="tabular-nums">
                              {formatDateRangeId(pkg.tanggal_mulai, pkg.tanggal_selesai)}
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
                          {formatRupiah(pkg.harga_satuan)}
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

      <DestinationPhotoModal
        open={photoModalOpen}
        destinationName={dest.nama}
        photos={photos}
        activeIndex={safeIndex}
        onSelectIndex={setActivePhotoIndex}
        onPrev={handlePrevPhoto}
        onNext={handleNextPhoto}
        onClose={() => setPhotoModalOpen(false)}
      />

      <PublicFooter />
    </div>
  );
};