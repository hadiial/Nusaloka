import React, { useEffect, useRef, useState } from 'react';
import { PublicFooter } from '../../components/PublicFooter';
import { PublicNavbar } from '../../components/PublicNavbar';
import { SafeImage } from '../../components/SafeImage';
import { useApp } from '../../context/AppContext';
import { HERO_IMAGES } from '../../utils/assets';
import {
  formatDateRangeId,
  formatRupiah,
  formatShortDurationFromDates,
  isPackageExpired,
} from '../../utils/formatters';

interface HorizontalShowcaseProps {
  itemsCount: number;
  ariaLabel: string;
  children: React.ReactNode;
}

const HorizontalShowcase: React.FC<HorizontalShowcaseProps> = ({
  itemsCount,
  ariaLabel,
  children,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const hasOverflow = itemsCount > 3;

  const updateScrollState = () => {
    const el = trackRef.current;
    if (!el) return;
    const maxScrollLeft = el.scrollWidth - el.clientWidth;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(maxScrollLeft > 4 && el.scrollLeft < maxScrollLeft - 4);
  };

  useEffect(() => {
    updateScrollState();
    window.addEventListener('resize', updateScrollState);
    return () => window.removeEventListener('resize', updateScrollState);
  }, [itemsCount]);

  const scrollByStep = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.firstElementChild as HTMLElement | null;
    const gap = 24;
    const singleCardStep = firstCard
      ? firstCard.getBoundingClientRect().width + gap
      : el.clientWidth * 0.85;
    const twoCardsStep = singleCardStep * 2;
    const maxScrollLeft = Math.max(0, el.scrollWidth - el.clientWidth);
    const nextScrollLeft = Math.max(
      0,
      Math.min(maxScrollLeft, el.scrollLeft + direction * twoCardsStep),
    );

    el.scrollTo({
      left: nextScrollLeft,
      behavior: 'smooth',
    });
  };

  if (!hasOverflow) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {children}
      </div>
    );
  }

  return (
    <div className="relative group/carousel">
      <div
        ref={trackRef}
        onScroll={updateScrollState}
        role="region"
        aria-label={ariaLabel}
        className="flex gap-6 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>

      <button
        type="button"
        onClick={() => scrollByStep(-1)}
        disabled={!canPrev}
        aria-label={`Geser ${ariaLabel} ke kiri`}
        className={`hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface shadow-md transition-all absolute left-3 top-1/2 -translate-y-1/2 z-10 ${
          canPrev
            ? 'opacity-95 hover:bg-light-surface-container-low hover:border-light-primary cursor-pointer'
            : 'opacity-0 pointer-events-none'
        }`}
      >
        <span className="material-symbols-outlined text-[20px]">chevron_left</span>
      </button>

      <button
        type="button"
        onClick={() => scrollByStep(1)}
        disabled={!canNext}
        aria-label={`Geser ${ariaLabel} ke kanan`}
        className={`hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface shadow-md transition-all absolute right-3 top-1/2 -translate-y-1/2 z-10 ${
          canNext
            ? 'opacity-95 hover:bg-light-surface-container-low hover:border-light-primary cursor-pointer'
            : 'opacity-0 pointer-events-none'
        }`}
      >
        <span className="material-symbols-outlined text-[20px]">chevron_right</span>
      </button>
    </div>
  );
};

export const HomePage: React.FC = () => {
  const {
    cities,
    categories,
    destinations,
    packages,
    getCity,
    getCategory,
    getGuide,
    getDestination,
    navigate,
    setCatalogPreset,
  } = useApp();

  const [keyword, setKeyword] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCatalogPreset({
      keyword: keyword.trim() || undefined,
      cityId: selectedCity || undefined,
      categoryId: selectedCategory || undefined,
    });
    navigate({ name: 'destinations' });
  };

  const handleCategoryClick = (categoryId: string) => {
    setCatalogPreset({ categoryId });
    navigate({ name: 'destinations' });
  };

  const featuredDestinations = [...destinations].sort(
    (a, b) => (b.rating ?? 0) - (a.rating ?? 0),
  );
  const activePackages = packages.filter((pkg) => !isPackageExpired(pkg.tanggal_selesai));
  const latestPackages = activePackages;
  const hasMoreDestinations = featuredDestinations.length > 3;
  const hasMorePackages = latestPackages.length > 3;

  const carouselCardWidthClass =
    'shrink-0 snap-start w-[88%] sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]';

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      <PublicNavbar />

      {/* Hero Section */}
      <section className="relative bg-light-inverse-surface overflow-hidden">
        <div className="absolute inset-0">
          <SafeImage
            src={HERO_IMAGES.rajaAmpat}
            alt="Panorama Kepulauan Raja Ampat"
            className="w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/70 via-slate-950/55 to-slate-950/85" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-light-secondary text-light-on-secondary text-label-md font-semibold shadow-xs">
              <span className="material-symbols-outlined text-[17px]">verified</span>
              <span>Portal Wisata Regional Indonesia</span>
            </span>
            <h1 className="text-display-lg-mobile sm:text-display-lg text-white font-extrabold tracking-tight">
              Temukan Pesona Terbaik Nusantara
            </h1>
            <p className="text-body-lg text-slate-200 max-w-2xl">
              Jelajahi berbagai destinasi alam, budaya, dan bahari Indonesia serta pesan paket
              wisata terkurasi bersama pemandu lokal tepercaya.
            </p>
          </div>

          {/* Hero Search Bar */}
          <form
            onSubmit={handleHeroSearch}
            className="mt-8 bg-light-surface-container-lowest rounded-xl p-4 sm:p-5 shadow-xl border border-light-outline-variant/60 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 items-end"
          >
            <div className="lg:col-span-5">
              <label className="block text-label-md font-semibold text-light-on-surface mb-1.5">
                Kata Kunci
              </label>
              <div className="relative">
                <span className="material-symbols-outlined text-[20px] text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                  search
                </span>
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Cari nama destinasi atau wisata..."
                  className="w-full h-11 pl-11 pr-3.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:ring-2 focus:ring-light-primary focus:border-light-primary"
                />
              </div>
            </div>

            <div className="lg:col-span-3">
              <label className="block text-label-md font-semibold text-light-on-surface mb-1.5">
                Kota
              </label>
              <div className="relative">
                <span className="material-symbols-outlined text-[20px] text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                  location_on
                </span>
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full h-11 pl-11 pr-9 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface appearance-none focus:outline-none focus:ring-2 focus:ring-light-primary focus:border-light-primary"
                >
                  <option value="">Semua Kota</option>
                  {cities.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nama_kota}
                    </option>
                  ))}
                </select>
                <span className="material-symbols-outlined text-[19px] text-light-outline absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  expand_more
                </span>
              </div>
            </div>

            <div className="lg:col-span-2">
              <label className="block text-label-md font-semibold text-light-on-surface mb-1.5">
                Kategori
              </label>
              <div className="relative">
                <span className="material-symbols-outlined text-[20px] text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                  category
                </span>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full h-11 pl-11 pr-9 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface appearance-none focus:outline-none focus:ring-2 focus:ring-light-primary focus:border-light-primary"
                >
                  <option value="">Semua</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.nama_kategori}
                    </option>
                  ))}
                </select>
                <span className="material-symbols-outlined text-[19px] text-light-outline absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  expand_more
                </span>
              </div>
            </div>

            <div className="lg:col-span-2">
              <button
                type="submit"
                className="w-full h-11 px-5 rounded-lg bg-light-secondary hover:bg-amber-400 text-light-on-secondary text-label-lg font-bold transition-colors inline-flex items-center justify-center whitespace-nowrap shadow-xs"
              >
                Cari
              </button>
            </div>
          </form>
        </div>
      </section>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
        {/* Kategori Populer */}
        <section>
          <h2 className="text-headline-md text-light-on-surface font-bold mb-5">
            Kategori Populer
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {categories.slice(0, 4).map((cat, idx) => {
              const catDestIds = new Set(
                destinations.filter((d) => d.kategori_id === cat.id).map((d) => d.id),
              );
              const pkgCount = activePackages.filter((p) =>
                (p.destinasi ?? []).some((stop) => catDestIds.has(stop.tempat_wisata_id)),
              ).length;
              const fallbackCount = pkgCount > 0 ? pkgCount : catDestIds.size;

              const boxTones = [
                'bg-light-primary-container text-light-on-primary-container',
                'bg-light-secondary-container text-light-on-secondary-container',
                'bg-light-tertiary-container text-light-on-tertiary-container',
                'bg-success-container text-on-success-container',
              ];
              const tone = boxTones[idx % boxTones.length];

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryClick(cat.id)}
                  className="group flex items-center gap-4 text-left p-4 sm:p-5 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary hover:shadow-sm transition-all"
                >
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${tone}`}
                  >
                    <span className="material-symbols-outlined text-[24px]">explore</span>
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-title-md text-light-on-surface font-bold truncate group-hover:text-light-primary transition-colors">
                      {cat.nama_kategori}
                    </h3>
                    <p className="text-body-md text-light-on-surface-variant tabular-nums">
                      {fallbackCount} Paket Tur
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Destinasi Unggulan */}
        <section>
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-headline-md text-light-on-surface font-bold">
                Destinasi Unggulan
              </h2>
              <p className="text-body-md text-light-on-surface-variant mt-1">
                Jelajahi destinasi wisata pilihan yang direkomendasikan oleh kami.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setCatalogPreset(null);
                navigate({ name: 'destinations' });
              }}
              className="px-4 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-label-lg text-light-on-surface transition-colors whitespace-nowrap"
            >
              Jelajahi Katalog
            </button>
          </div>

          <HorizontalShowcase
            itemsCount={featuredDestinations.length}
            ariaLabel="Destinasi Unggulan"
          >
            {featuredDestinations.map((dest) => {
              const city = getCity(dest.kota_id);
              const cat = getCategory(dest.kategori_id);
              const cover = (dest.foto ?? [])[0]?.url_foto;

              return (
                <article
                  key={dest.id}
                  className={`bg-light-surface-container-lowest rounded-lg border border-light-outline-variant overflow-hidden flex flex-col hover:shadow-lg transition-shadow ${
                    hasMoreDestinations ? carouselCardWidthClass : ''
                  }`}
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-light-surface-container-low">
                    <SafeImage
                      src={cover}
                      alt={dest.nama}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 rounded-md bg-light-surface-container-lowest/95 text-light-on-surface text-label-md font-semibold shadow-xs">
                        {cat?.nama_kategori ?? 'Wisata'}
                      </span>
                    </div>
                    <div className="absolute top-3 right-3">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-900/80 text-white text-label-md font-semibold tabular-nums">
                        <span className="material-symbols-outlined text-[15px] text-light-secondary filled">
                          star
                        </span>
                        {dest.rating !== null ? dest.rating.toFixed(1) : '-'}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-1.5 text-label-md text-light-outline mb-1">
                        <span className="material-symbols-outlined text-[16px] text-light-primary">
                          location_on
                        </span>
                        <span>{city?.nama_kota ?? 'Nusantara'}</span>
                      </div>
                      <h3 className="text-title-lg text-light-on-surface font-bold line-clamp-1">
                        {dest.nama}
                      </h3>
                      <p className="text-body-md text-light-on-surface-variant mt-1.5 line-clamp-2">
                        {dest.deskripsi ?? dest.alamat}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-3">
                      <div>
                        <span className="block text-[11px] text-light-outline uppercase tracking-wide">
                          Tiket Masuk (HTM)
                        </span>
                        <span className="text-title-md font-bold text-light-primary tabular-nums">
                          {formatRupiah(dest.htm)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate({ name: 'destination-detail', id: dest.id })}
                        className="px-4 py-2 rounded-md bg-light-primary-container hover:bg-light-primary text-light-on-primary-container hover:text-light-on-primary text-label-md font-semibold transition-colors whitespace-nowrap"
                      >
                        Lihat Detail
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </HorizontalShowcase>
        </section>

        {/* Paket Wisata Terbaru */}
        <section>
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-headline-md text-light-on-surface font-bold">
                Paket Wisata Terbaru
              </h2>
              <p className="text-body-md text-light-on-surface-variant mt-1">
                Jadwal keberangkatan terdekat dengan kuota terbatas. Login sebagai Wisatawan untuk
                memesan.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate({ name: 'packages' })}
              className="px-4 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-label-lg text-light-on-surface transition-colors whitespace-nowrap"
            >
              Jelajahi Paket
            </button>
          </div>

          {latestPackages.length === 0 ? (
            <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-10 text-center space-y-2">
              <span className="material-symbols-outlined text-4xl text-light-outline">
                event_busy
              </span>
              <h3 className="text-title-md font-bold text-light-on-surface">
                Belum ada paket wisata aktif saat ini
              </h3>
              <p className="text-body-md text-light-on-surface-variant">
                Jadwal keberangkatan paket wisata terbaru akan segera tersedia.
              </p>
            </div>
          ) : (
            <HorizontalShowcase
              itemsCount={latestPackages.length}
              ariaLabel="Paket Wisata Terbaru"
            >
            {latestPackages.map((pkg) => {
              const guide = getGuide(pkg.tour_guide_id);
              const firstDest = (pkg.destinasi ?? [])[0]
                ? getDestination((pkg.destinasi ?? [])[0].tempat_wisata_id)
                : undefined;
              const city = firstDest ? getCity(firstDest.kota_id) : undefined;
              const filledPct = Math.round(
                ((pkg.kuota_total - pkg.sisa_kuota) / Math.max(1, pkg.kuota_total)) * 100,
              );
              const shortDuration = formatShortDurationFromDates(
                pkg.tanggal_mulai,
                pkg.tanggal_selesai,
              );

              const isFull = pkg.sisa_kuota === 0;
              const isNearFull = pkg.sisa_kuota > 0 && pkg.sisa_kuota <= 3;
              const isLimited =
                pkg.sisa_kuota > 3 &&
                pkg.sisa_kuota <= Math.ceil(pkg.kuota_total * 0.5);

              const statusLabel = isFull
                ? 'Penuh'
                : isNearFull
                  ? 'Hampir Penuh'
                  : isLimited
                    ? 'Kuota Terbatas'
                    : 'Tersedia';

              const statusPillClass = isFull
                ? 'bg-error-container text-on-error-container'
                : isNearFull || isLimited
                  ? 'bg-warning-container text-on-warning-container'
                  : 'bg-success-container text-on-success-container';

              const barColorClass = isFull
                ? 'bg-error'
                : isNearFull || isLimited
                  ? 'bg-light-secondary'
                  : 'bg-light-primary';

              return (
                <article
                  key={pkg.id}
                  className={`bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-6 flex flex-col justify-between gap-5 hover:shadow-md transition-shadow ${
                    hasMorePackages ? carouselCardWidthClass : ''
                  }`}
                >
                  <div className="space-y-4">
                    {/* Top Pills */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container text-label-md font-semibold">
                        {shortDuration} · {city?.nama_kota ?? 'Nusantara'}
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full text-label-md font-semibold whitespace-nowrap ${statusPillClass}`}
                      >
                        {statusLabel}
                      </span>
                    </div>

                    {/* Title & Meta */}
                    <div className="space-y-2">
                      <h3 className="text-title-lg text-light-on-surface font-bold line-clamp-2">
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

                    {/* Sisa Kuota Progress */}
                    <div className="pt-1 space-y-2">
                      <div className="flex items-center justify-between text-label-md">
                        <span className="text-light-on-surface-variant">Sisa Kuota</span>
                        <span className="font-semibold text-light-on-surface tabular-nums">
                          {pkg.sisa_kuota} dari {pkg.kuota_total} peserta
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${barColorClass}`}
                          style={{ width: `${Math.min(100, Math.max(8, filledPct))}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Footer Price + Amber CTA */}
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
                      disabled={isFull}
                      className={`px-5 py-2.5 rounded-lg text-label-lg font-bold transition-colors whitespace-nowrap ${
                        isFull
                          ? 'bg-light-surface-container text-light-outline cursor-not-allowed'
                          : 'bg-light-secondary hover:bg-amber-400 text-light-on-secondary shadow-xs'
                      }`}
                    >
                      {isFull ? 'Penuh' : 'Pesan Paket'}
                    </button>
                  </div>
                </article>
              );
            })}
            </HorizontalShowcase>
          )}
        </section>
      </main>

      <PublicFooter />
    </div>
  );
};