import React, { useEffect, useMemo, useState } from 'react';
import { PublicFooter } from '../../components/PublicFooter';
import { PublicNavbar } from '../../components/PublicNavbar';
import { SafeImage } from '../../components/SafeImage';
import { useApp } from '../../context/AppContext';
import { formatRupiah } from '../../utils/formatters';

type SortOption = 'rating' | 'htm-asc' | 'newest';

export const DestinationCatalogPage: React.FC = () => {
  const {
    destinations,
    cities,
    categories,
    facilities,
    getCity,
    getCategory,
    navigate,
    catalogPreset,
    setCatalogPreset,
  } = useApp();

  const [keyword, setKeyword] = useState('');
  const [cityId, setCityId] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>([]);
  const [minHtm, setMinHtm] = useState('');
  const [maxHtm, setMaxHtm] = useState('');
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<SortOption>('rating');
  const [page, setPage] = useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const pageSize = 6;

  useEffect(() => {
    if (catalogPreset) {
      if (catalogPreset.keyword) setKeyword(catalogPreset.keyword);
      if (catalogPreset.cityId) setCityId(catalogPreset.cityId);
      if (catalogPreset.categoryId) setSelectedCategories([catalogPreset.categoryId]);
      setPage(1);
      setCatalogPreset(null);
    }
  }, [catalogPreset, setCatalogPreset]);

  const toggleCategory = (id: string) => {
    setPage(1);
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleFacility = (id: string) => {
    setPage(1);
    setSelectedFacilities((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const resetFilters = () => {
    setKeyword('');
    setCityId('');
    setSelectedCategories([]);
    setSelectedFacilities([]);
    setMinHtm('');
    setMaxHtm('');
    setMinRating(0);
    setSortBy('rating');
    setPage(1);
  };

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    const minPrice = minHtm ? Number(minHtm) : null;
    const maxPrice = maxHtm ? Number(maxHtm) : null;

    const list = destinations.filter((dest) => {
      const city = getCity(dest.kota_id);
      if (kw) {
        const matchText =
          dest.nama.toLowerCase().includes(kw) ||
          (dest.deskripsi ?? '').toLowerCase().includes(kw) ||
          (city?.nama_kota.toLowerCase().includes(kw) ?? false);
        if (!matchText) return false;
      }
      if (cityId && dest.kota_id !== cityId) return false;
      if (selectedCategories.length > 0 && !selectedCategories.includes(dest.kategori_id)) {
        return false;
      }
      if (
        selectedFacilities.length > 0 &&
        !selectedFacilities.every((fid) => (dest.fasilitas_ids ?? []).includes(fid))
      ) {
        return false;
      }
      if (minPrice !== null && !Number.isNaN(minPrice) && dest.htm < minPrice) return false;
      if (maxPrice !== null && !Number.isNaN(maxPrice) && dest.htm > maxPrice) return false;
      if (minRating > 0 && (dest.rating ?? 0) < minRating) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'rating') return (b.rating ?? 0) - (a.rating ?? 0);
      if (sortBy === 'htm-asc') return a.htm - b.htm;
      return (b.created_at ?? '').localeCompare(a.created_at ?? '');
    });
  }, [
    destinations,
    keyword,
    cityId,
    selectedCategories,
    selectedFacilities,
    minHtm,
    maxHtm,
    minRating,
    sortBy,
    getCity,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const shortCategoryLabel = (name?: string) => {
    if (!name) return 'Wisata';
    if (name.toLowerCase().includes('bahari')) return 'Bahari';
    if (name.toLowerCase().includes('budaya')) return 'Budaya';
    return name;
  };

  const filterSidebarContent = (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-1">
        <h2 className="text-title-md font-bold text-light-on-surface flex items-center gap-2">
          <span className="material-symbols-outlined text-[19px] text-light-primary">
            filter_alt
          </span>
          <span>Filter Destinasi</span>
        </h2>
        <button
          type="button"
          onClick={resetFilters}
          className="text-label-md text-light-primary hover:underline font-semibold"
        >
          Reset
        </button>
      </div>

      {/* Kata Kunci */}
      <div>
        <label className="block text-label-md font-semibold text-light-on-surface mb-1.5">
          Kata Kunci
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
            placeholder="Nama destinasi..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
          />
        </div>
      </div>

      {/* Kota / Kabupaten */}
      <div>
        <label className="block text-label-md font-semibold text-light-on-surface mb-1.5">
          Kota / Kabupaten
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
            <option value="">Semua Kota</option>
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

      {/* Kategori */}
      <div className="pt-2 border-t border-light-outline-variant/60">
        <span className="block text-label-md font-semibold text-light-on-surface mb-2.5">
          Kategori
        </span>
        <div className="space-y-2">
          {categories.slice(0, 4).map((cat) => (
            <label
              key={cat.id}
              className="flex items-center gap-2.5 text-body-md text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedCategories.includes(cat.id)}
                onChange={() => toggleCategory(cat.id)}
                className="w-4 h-4 rounded-full border-light-outline-variant text-light-primary focus:ring-light-primary"
              />
              <span>{cat.nama_kategori}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Fasilitas */}
      <div className="pt-2 border-t border-light-outline-variant/60">
        <span className="block text-label-md font-semibold text-light-on-surface mb-2.5">
          Fasilitas
        </span>
        <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
          {facilities.slice(0, 5).map((fac) => (
            <label
              key={fac.id}
              className="flex items-center gap-2.5 text-body-md text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedFacilities.includes(fac.id)}
                onChange={() => toggleFacility(fac.id)}
                className="w-4 h-4 rounded-full border-light-outline-variant text-light-primary focus:ring-light-primary"
              />
              <span>{fac.nama_fasilitas}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Rentang HTM */}
      <div className="pt-2 border-t border-light-outline-variant/60">
        <span className="block text-label-md font-semibold text-light-on-surface mb-2">
          Rentang HTM (Rp)
        </span>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            value={minHtm}
            onChange={(e) => {
              setMinHtm(e.target.value);
              setPage(1);
            }}
            placeholder="Min"
            className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-body-md tabular-nums focus:outline-none focus:ring-2 focus:ring-light-primary"
          />
          <input
            type="number"
            min={0}
            value={maxHtm}
            onChange={(e) => {
              setMaxHtm(e.target.value);
              setPage(1);
            }}
            placeholder="Maks"
            className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-body-md tabular-nums focus:outline-none focus:ring-2 focus:ring-light-primary"
          />
        </div>
      </div>

      {/* Rating Minimum */}
      <div className="pt-2 border-t border-light-outline-variant/60">
        <label className="block text-label-md font-semibold text-light-on-surface mb-2">
          Rating Minimum
        </label>
        <div className="relative">
          <select
            value={minRating}
            onChange={(e) => {
              setMinRating(Number(e.target.value));
              setPage(1);
            }}
            className="w-full px-3 py-2 pr-8 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface appearance-none focus:outline-none focus:ring-2 focus:ring-light-primary"
          >
            <option value={0}>Semua Rating</option>
            <option value={1}>1.0+ Bintang</option>
            <option value={2}>2.0+ Bintang</option>
            <option value={3}>3.0+ Bintang</option>
            <option value={4}>4.0+ Bintang</option>
            <option value={4.5}>4.5+ Bintang</option>
          </select>
          <span className="material-symbols-outlined text-[18px] text-light-outline absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
            expand_more
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      <PublicNavbar />

      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-label-md text-light-outline mb-3">
          <button
            type="button"
            onClick={() => navigate({ name: 'home' })}
            className="hover:text-light-primary"
          >
            Beranda
          </button>
          <span className="material-symbols-outlined text-[15px]">chevron_right</span>
          <span className="text-light-on-surface font-semibold">Katalog Destinasi</span>
        </nav>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-headline-lg-mobile sm:text-headline-lg text-light-on-surface font-extrabold">
              Katalog Destinasi Wisata
            </h1>
            <p className="text-body-md text-light-on-surface-variant mt-1">
              Temukan destinasi regional Indonesia sesuai kota, kategori, fasilitas, dan anggaran
              HTM Anda.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-label-lg font-semibold self-start"
          >
            <span className="material-symbols-outlined text-[19px]">filter_alt</span>
            <span>Filter</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-5 sticky top-24">
            {filterSidebarContent}
          </aside>

          {/* Mobile Drawer Filter */}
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
                {filterSidebarContent}
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="mt-6 w-full py-2.5 rounded-md bg-light-primary text-light-on-primary text-label-lg font-semibold"
                >
                  Terapkan Filter ({filtered.length})
                </button>
              </div>
            </div>
          )}

          {/* Main Grid */}
          <div className="lg:col-span-9 space-y-5">
            {/* Result & Sort Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-light-surface-container-lowest px-5 py-3.5 rounded-xl border border-light-outline-variant">
              <p className="text-body-md text-light-on-surface-variant tabular-nums">
                Menampilkan <strong className="text-light-on-surface">{paginated.length}</strong>{' '}
                dari <strong className="text-light-on-surface">{filtered.length}</strong>{' '}
                destinasi
              </p>
              <div className="flex items-center gap-2.5">
                <label className="text-label-md text-light-outline whitespace-nowrap">
                  Urutkan:
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as SortOption);
                    setPage(1);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-label-md font-semibold text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                >
                  <option value="rating">Rating Tertinggi</option>
                  <option value="htm-asc">HTM Terendah</option>
                  <option value="newest">Terbaru</option>
                </select>
              </div>
            </div>

            {paginated.length === 0 ? (
              <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-12 text-center space-y-3">
                <span className="material-symbols-outlined text-5xl text-light-outline">
                  search_off
                </span>
                <h3 className="text-title-lg text-light-on-surface font-bold">
                  Destinasi Tidak Ditemukan
                </h3>
                <p className="text-body-md text-light-on-surface-variant max-w-md mx-auto">
                  Tidak ada destinasi yang sesuai dengan kombinasi filter Anda. Coba ubah kata
                  kunci atau atur ulang filter.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary text-label-lg font-semibold"
                >
                  Reset Semua Filter
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {paginated.map((dest) => {
                    const city = getCity(dest.kota_id);
                    const cat = getCategory(dest.kategori_id);
                    return (
                      <article
                        key={dest.id}
                        className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant overflow-hidden flex flex-col hover:shadow-md transition-shadow"
                      >
                        <div className="relative aspect-[16/10] bg-light-surface-container-low overflow-hidden">
                          <SafeImage
                            src={(dest.foto ?? [])[0]?.url_foto}
                            alt={dest.nama}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute top-3 left-3">
                            <span className="px-2.5 py-1 rounded-full bg-light-surface-container-lowest/95 text-light-primary text-label-sm font-bold shadow-xs">
                              {shortCategoryLabel(cat?.nama_kategori)}
                            </span>
                          </div>
                          <div className="absolute top-3 right-3">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900/80 text-white text-label-sm font-bold tabular-nums">
                              <span className="material-symbols-outlined text-[14px] text-light-secondary filled">
                                star
                              </span>
                              {dest.rating !== null ? dest.rating.toFixed(1) : '-'}
                            </span>
                          </div>
                        </div>

                        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                          <div>
                            <div className="text-label-md text-light-outline flex items-center gap-1">
                              <span className="material-symbols-outlined text-[15px] text-light-primary">
                                location_on
                              </span>
                              <span className="truncate">{city?.nama_kota}</span>
                            </div>
                            <h3 className="text-title-md text-light-on-surface font-bold mt-1 line-clamp-1">
                              {dest.nama}
                            </h3>
                            <p className="text-body-md text-light-on-surface-variant mt-1.5 line-clamp-2">
                              {dest.deskripsi ?? dest.alamat}
                            </p>
                          </div>

                          <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-2">
                            <div>
                              <span className="block text-[11px] text-light-outline">HTM</span>
                              <span className="text-title-md font-extrabold text-light-primary tabular-nums">
                                {formatRupiah(dest.htm)}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => navigate({ name: 'destination-detail', id: dest.id })}
                              className="px-4 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary hover:text-light-primary text-label-md font-semibold text-light-on-surface transition-colors whitespace-nowrap"
                            >
                              Detail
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
