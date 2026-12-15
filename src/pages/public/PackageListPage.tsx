import React, { useMemo, useState } from 'react';
import { PublicFooter } from '../../components/PublicFooter';
import { PublicNavbar } from '../../components/PublicNavbar';
import { SafeImage } from '../../components/SafeImage';
import { useApp } from '../../context/AppContext';
import {
  formatDateId,
  formatDurationFromDates,
  formatRupiah,
  isPackageExpired,
} from '../../utils/formatters';

type PackageSort = 'date-asc' | 'price-asc' | 'quota-desc';

export const PackageListPage: React.FC = () => {
  const { packages, cities, getCity, getGuide, getDestination, navigate } = useApp();

  const [keyword, setKeyword] = useState('');
  const [cityId, setCityId] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState<PackageSort>('date-asc');
  const [page, setPage] = useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const pageSize = 4;

  const resetFilters = () => {
    setKeyword('');
    setCityId('');
    setDateFrom('');
    setDateTo('');
    setMinPrice('');
    setMaxPrice('');
    setSortBy('date-asc');
    setPage(1);
  };

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    const minP = minPrice ? Number(minPrice) : null;
    const maxP = maxPrice ? Number(maxPrice) : null;

    const list = packages.filter((pkg) => {
      if (isPackageExpired(pkg.tanggal_selesai)) return false;
      const guide = getGuide(pkg.tour_guide_id);
      const pkgCities = (pkg.destinasi ?? [])
        .map((s) => getDestination(s.tempat_wisata_id))
        .filter(Boolean)
        .map((d) => getCity(d!.kota_id))
        .filter(Boolean);
      const primaryCity = pkgCities[0];
      if (kw) {
        const hit =
          pkg.nama_paket.toLowerCase().includes(kw) ||
          (pkg.deskripsi ?? '').toLowerCase().includes(kw) ||
          (guide?.nama.toLowerCase().includes(kw) ?? false) ||
          pkgCities.some((c) => c!.nama_kota.toLowerCase().includes(kw));
        if (!hit) return false;
      }
      if (cityId && !pkgCities.some((c) => c!.id === cityId)) return false;
      if (dateFrom && pkg.tanggal_mulai < dateFrom) return false;
      if (dateTo && pkg.tanggal_mulai > dateTo) return false;
      if (minP !== null && !Number.isNaN(minP) && pkg.harga_satuan < minP) return false;
      if (maxP !== null && !Number.isNaN(maxP) && pkg.harga_satuan > maxP) return false;
      void primaryCity;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'date-asc') return a.tanggal_mulai.localeCompare(b.tanggal_mulai);
      if (sortBy === 'price-asc') return a.harga_satuan - b.harga_satuan;
      return b.sisa_kuota - a.sisa_kuota;
    });
  }, [
    packages,
    keyword,
    cityId,
    dateFrom,
    dateTo,
    minPrice,
    maxPrice,
    sortBy,
    getGuide,
    getCity,
    getDestination,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const filterPanel = (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant/60">
        <h2 className="text-title-md font-bold text-light-on-surface flex items-center gap-2">
          <span className="material-symbols-outlined text-[19px] text-light-primary">
            filter_alt
          </span>
          <span>Filter Paket</span>
        </h2>
        <button
          type="button"
          onClick={resetFilters}
          className="text-label-md text-light-primary font-semibold hover:underline"
        >
          Reset
        </button>
      </div>

      {/* Cari Paket atau Pemandu */}
      <div>
        <label className="block text-label-md font-semibold text-light-on-surface mb-1.5">
          Cari Paket atau Pemandu
        </label>
        <div className="relative">
          <span className="material-symbols-outlined text-[18px] text-light-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
            search
          </span>
          <input
            type="text"
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(1);
            }}
            placeholder="Nama paket, pemandu..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
          />
        </div>
      </div>

      {/* Kota Tujuan */}
      <div>
        <label className="block text-label-md font-semibold text-light-on-surface mb-1.5">
          Kota Tujuan
        </label>
        <div className="relative">
          <select
            value={cityId}
            onChange={(e) => {
              setCityId(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 pr-8 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface appearance-none focus:outline-none focus:ring-2 focus:ring-light-primary"
          >
            <option value="">Semua Kota Tujuan</option>
            {cities.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nama_kota}
              </option>
            ))}
          </select>
          <span className="material-symbols-outlined text-[18px] text-light-outline absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
            expand_more
          </span>
        </div>
      </div>

      {/* Rentang Tanggal Berangkat */}
      <div className="space-y-2.5 pt-1">
        <span className="block text-label-md font-semibold text-light-on-surface">
          Rentang Tanggal Berangkat
        </span>
        <div>
          <label className="block text-label-sm text-light-on-surface-variant mb-1">
            Dari Tanggal
          </label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => {
              setDateFrom(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
          />
        </div>
        <div>
          <label className="block text-label-sm text-light-on-surface-variant mb-1">
            Sampai Tanggal
          </label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => {
              setDateTo(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
          />
        </div>
      </div>

      {/* Rentang Harga / Orang (Rp) */}
      <div className="pt-1">
        <span className="block text-label-md font-semibold text-light-on-surface mb-1.5">
          Rentang Harga / Orang (Rp)
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          <input
            type="number"
            min={0}
            step={100000}
            value={minPrice}
            onChange={(e) => {
              setMinPrice(e.target.value);
              setPage(1);
            }}
            placeholder="Min"
            className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-light-primary"
          />
          <input
            type="number"
            min={0}
            step={100000}
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setPage(1);
            }}
            placeholder="Maks"
            className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-light-primary"
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      <PublicNavbar />

      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <nav className="flex items-center gap-2 text-label-md text-light-outline mb-3">
          <button
            type="button"
            onClick={() => navigate({ name: 'home' })}
            className="hover:text-light-primary"
          >
            Beranda
          </button>
          <span>/</span>
          <span className="text-light-on-surface font-semibold">Daftar Paket Wisata</span>
        </nav>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-headline-lg-mobile sm:text-headline-lg text-light-on-surface font-bold">
              Daftar Paket Wisata
            </h1>
            <p className="text-body-md text-light-on-surface-variant mt-1">
              Pilih jadwal keberangkatan, lihat sisa kuota kursi, dan pesan perjalanan Anda.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-label-lg font-semibold self-start"
          >
            <span className="material-symbols-outlined text-[19px] text-light-primary">
              filter_alt
            </span>
            <span>Filter Paket</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <aside className="hidden lg:block lg:col-span-3 bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-5 sticky top-24">
            {filterPanel}
          </aside>

          {mobileFilterOpen && (
            <div className="fixed inset-0 z-50 lg:hidden flex">
              <div
                className="fixed inset-0 bg-light-scrim/50"
                onClick={() => setMobileFilterOpen(false)}
              />
              <div className="relative w-80 max-w-[85vw] bg-light-surface-container-lowest h-full overflow-y-auto p-5 z-10 shadow-2xl">
                <div className="flex justify-end mb-2">
                  <button
                    type="button"
                    onClick={() => setMobileFilterOpen(false)}
                    className="p-1.5 rounded-md hover:bg-light-surface-container-low"
                  >
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>
                {filterPanel}
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="mt-6 w-full py-2.5 rounded-md bg-light-primary text-light-on-primary text-label-lg font-semibold"
                >
                  Tampilkan ({filtered.length})
                </button>
              </div>
            </div>
          )}

          <div className="lg:col-span-9 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-light-surface-container-lowest px-4 py-3 rounded-lg border border-light-outline-variant">
              <p className="text-body-md text-light-on-surface-variant tabular-nums">
                Menampilkan <strong className="text-light-on-surface">{paginated.length}</strong>{' '}
                dari <strong className="text-light-on-surface">{filtered.length}</strong> paket
                wisata
              </p>
              <div className="flex items-center gap-2">
                <label className="text-label-md text-light-outline whitespace-nowrap">
                  Urutkan:
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as PackageSort);
                    setPage(1);
                  }}
                  className="px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-label-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                >
                  <option value="date-asc">Keberangkatan Terdekat</option>
                  <option value="price-asc">Harga Terendah</option>
                  <option value="quota-desc">Sisa Kuota Terbanyak</option>
                </select>
              </div>
            </div>

            {paginated.length === 0 ? (
              <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-12 text-center space-y-3">
                <span className="material-symbols-outlined text-5xl text-light-outline">
                  luggage
                </span>
                <h3 className="text-title-lg font-bold">Paket Wisata Tidak Ditemukan</h3>
                <p className="text-body-md text-light-on-surface-variant">
                  Coba sesuaikan rentang tanggal, harga, atau kota tujuan.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary text-label-lg font-semibold"
                >
                  Reset Filter
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {paginated.map((pkg) => {
                    const firstDest = (pkg.destinasi ?? [])[0]
                      ? getDestination((pkg.destinasi ?? [])[0].tempat_wisata_id)
                      : undefined;
                    const city = firstDest ? getCity(firstDest.kota_id) : undefined;
                    const guide = getGuide(pkg.tour_guide_id);
                    const isFull = pkg.sisa_kuota === 0;
                    const usedPct = Math.round(
                      ((pkg.kuota_total - pkg.sisa_kuota) / Math.max(1, pkg.kuota_total)) * 100,
                    );
                    const durationLabel = formatDurationFromDates(
                      pkg.tanggal_mulai,
                      pkg.tanggal_selesai,
                    );

                    return (
                      <article
                        key={pkg.id}
                        className={`bg-light-surface-container-lowest rounded-lg border border-light-outline-variant overflow-hidden flex flex-col ${
                          isFull ? 'opacity-85' : 'hover:shadow-md transition-shadow'
                        }`}
                      >
                        <div className="relative aspect-[16/9] bg-light-surface-container-low overflow-hidden">
                          <SafeImage
                            src={firstDest?.foto[0]?.url_foto}
                            alt={pkg.nama_paket}
                            className={`w-full h-full object-cover ${isFull ? 'grayscale-[40%]' : ''}`}
                          />
                          <div className="absolute top-3 left-3 flex items-center gap-2">
                            <span className="px-2.5 py-1 rounded bg-slate-900/80 text-white text-label-md font-semibold">
                              {durationLabel}
                            </span>
                            <span className="px-2.5 py-1 rounded bg-light-surface-container-lowest/95 text-light-on-surface text-label-md font-semibold">
                              {city?.nama_kota ?? 'Nusantara'}
                            </span>
                          </div>
                          {isFull && (
                            <div className="absolute top-3 right-3">
                              <span className="px-2.5 py-1 rounded bg-error text-on-error text-label-md font-bold">
                                Penuh
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                          <div className="space-y-3">
                            <div>
                              <h3 className="text-title-lg font-bold text-light-on-surface">
                                {pkg.nama_paket}
                              </h3>
                              {pkg.deskripsi && (
                                <p className="text-body-md text-light-on-surface-variant mt-1 line-clamp-2">
                                  {pkg.deskripsi}
                                </p>
                              )}
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-label-md text-light-on-surface-variant">
                              <div className="flex items-center gap-1.5">
                                <span className="material-symbols-outlined text-[16px] text-light-primary">
                                  event
                                </span>
                                <span className="truncate">
                                  {formatDateId(pkg.tanggal_mulai)} –{' '}
                                  {formatDateId(pkg.tanggal_selesai)}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="material-symbols-outlined text-[16px] text-light-primary">
                                  badge
                                </span>
                                <span className="truncate">{guide?.nama}</span>
                              </div>
                            </div>

                            <div>
                              <div className="flex items-center justify-between text-label-md mb-1">
                                <span className="text-light-outline">Sisa Kuota</span>
                                <span
                                  className={`font-semibold tabular-nums ${
                                    isFull
                                      ? 'text-error'
                                      : pkg.sisa_kuota <= 3
                                        ? 'text-warning'
                                        : 'text-success'
                                  }`}
                                >
                                  {isFull
                                    ? '0 kursi tersisa (Penuh)'
                                    : `${pkg.sisa_kuota} dari ${pkg.kuota_total} kursi`}
                                </span>
                              </div>
                              <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${
                                    isFull
                                      ? 'bg-error'
                                      : pkg.sisa_kuota <= 3
                                        ? 'bg-light-secondary'
                                        : 'bg-light-primary'
                                  }`}
                                  style={{ width: `${Math.min(100, Math.max(8, usedPct))}%` }}
                                />
                              </div>
                            </div>
                          </div>

                          <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-3">
                            <div>
                              <span className="block text-[11px] text-light-outline">
                                Harga per Wisatawan
                              </span>
                              <span className="text-title-md font-extrabold text-light-primary tabular-nums">
                                {formatRupiah(pkg.harga_satuan)}
                              </span>
                            </div>
                            <button
                              type="button"
                              disabled={isFull}
                              onClick={() => navigate({ name: 'package-detail', id: pkg.id })}
                              className={`px-4 py-2 rounded-md text-label-md font-semibold transition-colors whitespace-nowrap ${
                                isFull
                                  ? 'bg-light-surface-container text-light-outline cursor-not-allowed'
                                  : 'bg-light-primary hover:bg-light-on-primary-container text-light-on-primary'
                              }`}
                            >
                              {isFull ? 'Kuota Penuh' : 'Detail & Pesan'}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* Pagination Bar */}
                <div className="pt-4 border-t border-light-outline-variant/60 flex items-center justify-between gap-4">
                  <span className="text-body-md text-light-on-surface-variant tabular-nums">
                    Halaman <strong className="text-light-on-surface">{currentPage}</strong> dari{' '}
                    <strong className="text-light-on-surface">{totalPages}</strong>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={currentPage <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="w-9 h-9 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low disabled:opacity-40 flex items-center justify-center"
                      aria-label="Halaman sebelumnya"
                    >
                      <span className="material-symbols-outlined text-[18px]">chevron_left</span>
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setPage(num)}
                        className={`w-9 h-9 rounded-lg text-label-md font-bold tabular-nums transition-colors ${
                          num === currentPage
                            ? 'bg-light-primary text-light-on-primary'
                            : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={currentPage >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="w-9 h-9 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low disabled:opacity-40 flex items-center justify-center"
                      aria-label="Halaman berikutnya"
                    >
                      <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <PublicFooter />
    </div>
  );
};