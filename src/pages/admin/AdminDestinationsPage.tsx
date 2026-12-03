import React, { useMemo, useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { SafeImage } from '../../components/SafeImage';
import { useApp } from '../../context/AppContext';
import { IMAGES } from '../../data/seedData';
import { Destination, DestinationPhoto } from '../../types';
import { formatRupiah } from '../../utils/formatters';

export const AdminDestinationsPage: React.FC = () => {
  const {
    destinations,
    cities,
    categories,
    facilities,
    getCity,
    getCategory,
    saveDestination,
    deleteDestination,
  } = useApp();

  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 5;

  const [editing, setEditing] = useState<Destination | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Destination | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [cityId, setCityId] = useState(cities[0]?.id ?? '');
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '');
  const [htm, setHtm] = useState('50000');
  const [rating, setRating] = useState('4.8');
  const [address, setAddress] = useState('');
  const [openHours, setOpenHours] = useState('07:00 – 17:00 WIB');
  const [mapsUrl, setMapsUrl] = useState('https://maps.google.com');
  const [description, setDescription] = useState('');
  const [featured, setFeatured] = useState(true);
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>([]);
  const [photos, setPhotos] = useState<DestinationPhoto[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [formError, setFormError] = useState('');

  const formatBytesLabel = (bytes: number) => {
    if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  };

  const openCreateForm = () => {
    setEditing(null);
    setIsCreating(true);
    setName('');
    setCityId(cities[0]?.id ?? '');
    setCategoryId(categories[0]?.id ?? '');
    setHtm('50000');
    setRating('4.8');
    setAddress('');
    setOpenHours('07:00 – 17:00 WIB');
    setMapsUrl('https://maps.google.com');
    setDescription('');
    setFeatured(true);
    setSelectedFacilities([]);
    setPhotos([]);
    setFormError('');
  };

  const populateFromDest = (dest: Destination) => {
    setName(dest.name);
    setCityId(dest.cityId);
    setCategoryId(dest.categoryId);
    setHtm(String(dest.htm));
    setRating(String(dest.rating));
    setAddress(dest.address);
    setOpenHours(dest.openHours);
    setMapsUrl(dest.mapsUrl);
    setDescription(dest.description);
    setFeatured(Boolean(dest.featured));
    setSelectedFacilities([...dest.facilityIds]);
    setPhotos(
      dest.photos.map((p, idx) => ({
        ...p,
        fileName: p.fileName ?? `foto_destinasi_${idx + 1}.jpg`,
        fileSizeLabel: p.fileSizeLabel ?? '1.2 MB',
      })),
    );
    setFormError('');
  };

  const openEditForm = (dest: Destination) => {
    setEditing(dest);
    setIsCreating(true);
    populateFromDest(dest);
  };

  const handleResetForm = () => {
    if (editing) {
      populateFromDest(editing);
    } else {
      openCreateForm();
    }
  };

  const toggleFacility = (id: string) => {
    setSelectedFacilities((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const processFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    Array.from(fileList).forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      if (file.size > 2 * 1024 * 1024) {
        setFormError(`Ukuran file ${file.name} melebihi batas maksimal 2MB.`);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPhotos((prev) => [
            ...prev,
            {
              id: `ph-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              url: reader.result as string,
              caption: file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '),
              fileName: file.name,
              fileSizeLabel: formatBytesLabel(file.size),
            },
          ]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    processFiles(e.target.files);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    processFiles(e.dataTransfer.files);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !address.trim() || !description.trim()) {
      setFormError('Nama destinasi, alamat lengkap, dan deskripsi wajib diisi.');
      return;
    }
    saveDestination({
      id: editing?.id,
      name: name.trim(),
      cityId,
      categoryId,
      htm: Math.max(0, Number(htm) || 0),
      rating: Math.min(5, Math.max(0, Number(rating) || 4.8)),
      reviewCount: editing?.reviewCount ?? 120,
      address: address.trim(),
      openHours: openHours.trim(),
      mapsUrl: mapsUrl.trim() || 'https://maps.google.com',
      description: description.trim(),
      facilityIds: selectedFacilities,
      photos:
        photos.length > 0
          ? photos
          : [{ id: `ph-${Date.now()}`, url: IMAGES.labuanBajo, caption: name.trim() }],
      featured,
    });
    setIsCreating(false);
    setEditing(null);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return destinations.filter((d) => {
      if (q && !d.name.toLowerCase().includes(q) && !d.address.toLowerCase().includes(q)) {
        return false;
      }
      if (cityFilter && d.cityId !== cityFilter) return false;
      if (catFilter && d.categoryId !== catFilter) return false;
      return true;
    });
  }, [destinations, search, cityFilter, catFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <AdminLayout
      title="Kelola Destinasi Wisata"
      subtitle="Tambah, sunting, atur fasilitas, dan kelola galeri foto destinasi"
    >
      {isCreating ? (
        <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-6 sm:p-7 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-light-outline-variant">
            <div>
              <h2 className="text-title-lg font-bold text-light-on-surface">
                {editing ? `Edit Destinasi: ${editing.name}` : 'Tambah Destinasi Wisata Baru'}
              </h2>
              <p className="text-body-md text-light-outline mt-0.5">
                Lengkapi informasi destinasi, fasilitas, serta galeri foto resmi
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <span
                className={`px-3 py-1 rounded-full text-label-sm font-semibold ${
                  editing
                    ? 'bg-warning-container text-on-warning-container'
                    : 'bg-light-primary-container text-light-on-primary-container'
                }`}
              >
                {editing ? 'Mode Edit' : 'Mode Tambah'}
              </span>
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="px-3.5 py-1.5 rounded-md border border-light-outline-variant hover:bg-light-surface-container-low text-label-md font-semibold text-light-on-surface"
              >
                Kembali ke Daftar
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {formError && (
              <div className="p-3 rounded-md bg-error-container text-on-error-container text-body-md flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] shrink-0">error</span>
                <span>{formError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-label-md font-semibold text-light-on-surface mb-1.5">
                  Nama Destinasi *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Taman Nasional Komodo"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>

              <div>
                <label className="block text-label-md font-semibold text-light-on-surface mb-1.5">
                  Kota / Kabupaten *
                </label>
                <div className="relative">
                  <select
                    value={cityId}
                    onChange={(e) => setCityId(e.target.value)}
                    className="w-full px-3.5 py-2.5 pr-9 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface appearance-none focus:outline-none focus:ring-2 focus:ring-light-primary"
                  >
                    {cities.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <span className="material-symbols-outlined text-[18px] text-light-outline absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    expand_more
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-label-md font-semibold text-light-on-surface mb-1.5">
                  Kategori *
                </label>
                <div className="relative">
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-3.5 py-2.5 pr-9 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface appearance-none focus:outline-none focus:ring-2 focus:ring-light-primary"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  <span className="material-symbols-outlined text-[18px] text-light-outline absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    expand_more
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-label-md font-semibold text-light-on-surface mb-1.5">
                  Alamat Lengkap *
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Pulau Komodo, Kec. Komodo, Kab. Manggarai Barat, NTT"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>

              <div>
                <label className="block text-label-md font-semibold text-light-on-surface mb-1.5">
                  Link Google Maps *
                </label>
                <input
                  type="url"
                  value={mapsUrl}
                  onChange={(e) => setMapsUrl(e.target.value)}
                  placeholder="https://maps.google.com/?q=..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>

              <div>
                <label className="block text-label-md font-semibold text-light-on-surface mb-1.5">
                  Harga Tiket Masuk (HTM) *
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-label-md font-semibold text-light-outline pointer-events-none">
                    Rp
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={htm}
                    onChange={(e) => setHtm(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-light-outline-variant text-body-md text-light-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-label-md font-semibold text-light-on-surface mb-1.5">
                  Rating (0.0 – 5.0) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="5"
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant text-body-md text-light-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-label-md font-semibold text-light-on-surface mb-1.5">
                  Deskripsi Destinasi *
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tuliskan deskripsi lengkap destinasi wisata..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>
            </div>

            {/* Facilities */}
            <div>
              <span className="block text-label-md font-semibold text-light-on-surface mb-2.5">
                Fasilitas Tersedia (Pilih satu atau lebih)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {facilities.map((fac) => {
                  const active = selectedFacilities.includes(fac.id);
                  return (
                    <button
                      key={fac.id}
                      type="button"
                      onClick={() => toggleFacility(fac.id)}
                      className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border text-left text-body-md transition-colors ${
                        active
                          ? 'border-light-primary/50 bg-light-surface-container-low text-light-on-surface font-medium'
                          : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:border-light-primary/40'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 flex items-center justify-center shrink-0 transition-colors ${
                          active
                            ? 'rounded-[4px] bg-light-primary text-white'
                            : 'rounded-full border border-light-outline-variant bg-white'
                        }`}
                      >
                        {active && (
                          <span className="material-symbols-outlined text-[13px] font-bold">
                            check
                          </span>
                        )}
                      </span>
                      <span className="truncate">{fac.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Galeri Foto Destinasi */}
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-label-md font-semibold text-light-on-surface">
                  Galeri Foto Destinasi
                </h3>
                <span className="text-label-sm text-light-outline">
                  Format JPG/PNG/WEBP, maks. 2MB per foto
                </span>
              </div>

              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`block rounded-xl border-2 border-dashed p-7 text-center cursor-pointer transition-colors ${
                  isDragging
                    ? 'border-light-primary bg-light-primary-container/25'
                    : 'border-light-outline-variant bg-light-surface-container-low/50 hover:border-light-primary/60 hover:bg-light-surface-container-low'
                }`}
              >
                <div className="w-11 h-11 rounded-full bg-light-primary-container text-light-primary flex items-center justify-center mx-auto mb-2.5">
                  <span className="material-symbols-outlined text-[22px]">cloud_upload</span>
                </div>
                <p className="text-label-lg font-bold text-light-on-surface">
                  Seret &amp; lepas foto di sini, atau klik untuk memilih file
                </p>
                <p className="text-label-md text-light-outline mt-1">
                  Mendukung unggah multi-foto (JPG, PNG, WEBP — maksimal 2MB/file)
                </p>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              {photos.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {photos.map((photo, idx) => (
                    <div
                      key={photo.id}
                      className="flex items-start gap-3.5 p-3.5 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest"
                    >
                      <div className="w-28 h-20 rounded-lg overflow-hidden bg-light-surface-container-low border border-light-outline-variant/60 shrink-0">
                        <SafeImage
                          src={photo.url}
                          alt={photo.caption}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-label-md font-mono text-light-on-surface-variant truncate">
                            {photo.fileName ?? `foto_${idx + 1}.jpg`} ({photo.fileSizeLabel ?? '1.2 MB'})
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setPhotos((prev) => prev.filter((p) => p.id !== photo.id))
                            }
                            className="text-error hover:bg-error-container/50 rounded p-0.5 shrink-0 transition-colors"
                            aria-label="Hapus foto"
                          >
                            <span className="material-symbols-outlined text-[16px]">close</span>
                          </button>
                        </div>
                        <input
                          type="text"
                          value={photo.caption}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPhotos((prev) =>
                              prev.map((p, i) => (i === idx ? { ...p, caption: val } : p)),
                            );
                          }}
                          placeholder="Keterangan / caption foto..."
                          className="w-full px-3 py-1.5 rounded-md border border-light-outline-variant text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-light-outline-variant">
              <label className="flex items-center gap-2 text-body-md font-medium text-light-on-surface-variant cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                />
                <span>Tampilkan di Destinasi Unggulan Beranda</span>
              </label>

              <div className="flex items-center gap-3 ml-auto">
                <button
                  type="button"
                  onClick={handleResetForm}
                  className="px-4 py-2.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-label-lg font-semibold text-light-on-surface transition-colors"
                >
                  Reset Formulir
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-md bg-light-primary hover:bg-light-on-primary-container text-light-on-primary text-label-lg font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">check_circle</span>
                  <span>Simpan Destinasi</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Toolbar */}
          <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Cari nama destinasi..."
                className="px-3.5 py-2 rounded-md border border-light-outline-variant text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
              <select
                value={cityFilter}
                onChange={(e) => {
                  setCityFilter(e.target.value);
                  setPage(1);
                }}
                className="px-3.5 py-2 rounded-md border border-light-outline-variant text-body-md"
              >
                <option value="">Semua Kota</option>
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select
                value={catFilter}
                onChange={(e) => {
                  setCatFilter(e.target.value);
                  setPage(1);
                }}
                className="px-3.5 py-2 rounded-md border border-light-outline-variant text-body-md"
              >
                <option value="">Semua Kategori</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={openCreateForm}
              className="px-4 py-2.5 rounded-md bg-light-primary hover:bg-light-on-primary-container text-light-on-primary text-label-lg font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[20px]">add</span>
              <span>Tambah Destinasi</span>
            </button>
          </div>

          {/* Table */}
          <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant text-label-md text-light-on-surface-variant">
                  <tr>
                    <th className="py-3.5 px-4 font-semibold">Foto</th>
                    <th className="py-3.5 px-4 font-semibold">Nama Destinasi</th>
                    <th className="py-3.5 px-4 font-semibold">Kota</th>
                    <th className="py-3.5 px-4 font-semibold">Kategori</th>
                    <th className="py-3.5 px-4 font-semibold">HTM</th>
                    <th className="py-3.5 px-4 font-semibold">Rating</th>
                    <th className="py-3.5 px-4 font-semibold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant text-body-md">
                  {paginated.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-light-outline">
                        Tidak ada destinasi yang sesuai filter.
                      </td>
                    </tr>
                  ) : (
                    paginated.map((dest) => {
                      const city = getCity(dest.cityId);
                      const cat = getCategory(dest.categoryId);
                      return (
                        <tr key={dest.id} className="hover:bg-light-surface-container-low/40">
                          <td className="py-3 px-4">
                            <div className="w-16 h-11 rounded overflow-hidden border border-light-outline-variant">
                              <SafeImage
                                src={dest.photos[0]?.url}
                                alt={dest.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-light-on-surface">{dest.name}</div>
                            <div className="text-label-sm text-light-outline">
                              {dest.photos.length} foto • {dest.facilityIds.length} fasilitas
                            </div>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">{city?.name}</td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className="px-2.5 py-0.5 rounded bg-light-primary-container text-light-on-primary-container text-label-sm font-semibold">
                              {cat?.name}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-bold text-light-primary tabular-nums whitespace-nowrap">
                            {formatRupiah(dest.htm)}
                          </td>
                          <td className="py-3 px-4 tabular-nums whitespace-nowrap">
                            <span className="inline-flex items-center gap-1 font-semibold">
                              <span className="material-symbols-outlined text-[16px] text-light-secondary filled">
                                star
                              </span>
                              {dest.rating.toFixed(1)}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                            <button
                              type="button"
                              onClick={() => openEditForm(dest)}
                              className="px-3 py-1.5 rounded-md border border-light-outline-variant hover:bg-light-surface-container-low text-label-md font-semibold"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(dest)}
                              className="px-3 py-1.5 rounded-md border border-error/40 text-error hover:bg-error-container/40 text-label-md font-semibold"
                            >
                              Hapus
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="px-4 py-3 border-t border-light-outline-variant bg-light-surface-container-low/50 flex items-center justify-between text-label-md text-light-on-surface-variant">
              <span className="tabular-nums">
                Halaman {currentPage} dari {totalPages} ({filtered.length} destinasi)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest disabled:opacity-50"
                >
                  Sebelumnya
                </button>
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest disabled:opacity-50"
                >
                  Berikutnya
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/60 p-4">
          <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-title-lg font-bold text-light-on-surface">
              Hapus Destinasi Wisata?
            </h3>
            <p className="text-body-md text-light-on-surface-variant">
              Destinasi <strong>{deleteTarget.name}</strong> akan dihapus permanen jika tidak sedang
              digunakan dalam rute paket wisata aktif.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-md border border-light-outline-variant text-label-lg font-semibold"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteDestination(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 rounded-md bg-error text-on-error text-label-lg font-semibold"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
