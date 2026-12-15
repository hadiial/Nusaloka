import React, { useMemo, useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { CancelFormConfirmModal } from '../../components/CancelFormConfirmModal';
import { SafeImage } from '../../components/SafeImage';
import { useApp } from '../../context/AppContext';
import { Destination } from '../../types';
import { formatRupiah } from '../../utils/formatters';

type FormPhotoItem =
  | { kind: 'existing'; id: string; url_foto: string; keterangan: string }
  | { kind: 'file'; key: string; file: File; previewUrl: string; keterangan: string; sizeLabel: string }
  | { kind: 'url'; key: string; url_foto: string; keterangan: string };

export const AdminDestinationsPage: React.FC = () => {
  const {
    destinations,
    destinationsLoading,
    destinationsError,
    refreshDestinations,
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
  const pageSize = 10;

  const [editing, setEditing] = useState<Destination | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [cancelFormConfirmOpen, setCancelFormConfirmOpen] = useState(false);
  const [resetFormConfirmOpen, setResetFormConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Destination | null>(null);

  // Form state (hanya kolom yang ada di tabel tempat_wisata, foto_tempat_wisata, tempat_wisata_fasilitas)
  const [nama, setNama] = useState('');
  const [kotaId, setKotaId] = useState(cities[0]?.id ?? '');
  const [kategoriId, setKategoriId] = useState(categories[0]?.id ?? '');
  const [htm, setHtm] = useState('0');
  const [rating, setRating] = useState('');
  const [alamat, setAlamat] = useState('');
  const [linkGmaps, setLinkGmaps] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>([]);
  const [photos, setPhotos] = useState<FormPhotoItem[]>([]);
  const [deletedFotoIds, setDeletedFotoIds] = useState<string[]>([]);
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [newPhotoCaption, setNewPhotoCaption] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const formatBytesLabel = (bytes: number) => {
    if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  };

  const openCreateForm = () => {
    setEditing(null);
    setIsCreating(true);
    setNama('');
    setKotaId(cities[0]?.id ?? '');
    setKategoriId(categories[0]?.id ?? '');
    setHtm('0');
    setRating('');
    setAlamat('');
    setLinkGmaps('');
    setDeskripsi('');
    setSelectedFacilities([]);
    setPhotos([]);
    setDeletedFotoIds([]);
    setNewPhotoUrl('');
    setNewPhotoCaption('');
    setFormError('');
    setFieldErrors({});
  };

  const populateFromDest = (dest: Destination) => {
    setNama(dest.nama);
    setKotaId(dest.kota_id);
    setKategoriId(dest.kategori_id);
    setHtm(String(dest.htm));
    setRating(dest.rating !== null ? String(dest.rating) : '');
    setAlamat(dest.alamat);
    setLinkGmaps(dest.link_gmaps ?? '');
    setDeskripsi(dest.deskripsi ?? '');
    setSelectedFacilities([...(dest.fasilitas_ids ?? [])]);
    setPhotos(
      (dest.foto ?? []).map((p) => ({
        kind: 'existing',
        id: p.id,
        url_foto: p.url_foto,
        keterangan: p.keterangan ?? '',
      })),
    );
    setDeletedFotoIds([]);
    setNewPhotoUrl('');
    setNewPhotoCaption('');
    setFormError('');
    setFieldErrors({});
  };

  const openEditForm = (dest: Destination) => {
    setEditing(dest);
    setIsCreating(true);
    populateFromDest(dest);
  };

  const handleRequestCancelForm = () => {
    if (submitting) return;
    setCancelFormConfirmOpen(true);
  };

  const handleConfirmCancelForm = () => {
    photos.forEach((p) => {
      if (p.kind === 'file') {
        URL.revokeObjectURL(p.previewUrl);
      }
    });
    setCancelFormConfirmOpen(false);
    setIsCreating(false);
    setEditing(null);
    setPhotos([]);
    setDeletedFotoIds([]);
    setFormError('');
    setFieldErrors({});
  };

  const handleRequestResetForm = () => {
    if (submitting) return;
    setResetFormConfirmOpen(true);
  };

  const handleConfirmResetForm = () => {
    photos.forEach((p) => {
      if (p.kind === 'file') {
        URL.revokeObjectURL(p.previewUrl);
      }
    });
    setResetFormConfirmOpen(false);
    handleResetForm();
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
      const previewUrl = URL.createObjectURL(file);
      setPhotos((prev) => [
        ...prev,
        {
          kind: 'file',
          key: `file-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          file,
          previewUrl,
          keterangan: '',
          sizeLabel: formatBytesLabel(file.size),
        },
      ]);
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

  const handleAddPhotoUrl = () => {
    const trimmed = newPhotoUrl.trim();
    if (!trimmed) return;
    setPhotos((prev) => [
      ...prev,
      {
        kind: 'url',
        key: `url-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        url_foto: trimmed,
        keterangan: newPhotoCaption.trim(),
      },
    ]);
    setNewPhotoUrl('');
    setNewPhotoCaption('');
  };

  const handleRemovePhoto = (idx: number) => {
    const item = photos[idx];
    if (!item) return;
    if (item.kind === 'existing') {
      setDeletedFotoIds((prev) => [...prev, item.id]);
    } else if (item.kind === 'file') {
      URL.revokeObjectURL(item.previewUrl);
    }
    setPhotos((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFieldErrors({});

    if (!nama.trim() || !alamat.trim() || !kotaId || !kategoriId) {
      setFormError('Nama tempat wisata, kota, kategori, dan alamat wajib diisi.');
      return;
    }

    const parsedRating = rating.trim() === '' ? null : Number(rating);

    const existingFoto = photos
      .filter((p): p is Extract<FormPhotoItem, { kind: 'existing' }> => p.kind === 'existing')
      .map((p) => ({ id: p.id, keterangan: p.keterangan.trim() || null }));

    const newFotoFiles = photos
      .filter((p): p is Extract<FormPhotoItem, { kind: 'file' }> => p.kind === 'file')
      .map((p) => ({ file: p.file, keterangan: p.keterangan.trim() }));

    const newFotoUrls = photos
      .filter((p): p is Extract<FormPhotoItem, { kind: 'url' }> => p.kind === 'url')
      .map((p) => ({ url_foto: p.url_foto, keterangan: p.keterangan.trim() || null }));

    setSubmitting(true);
    try {
      const result = await saveDestination({
        id: editing?.id,
        kota_id: kotaId,
        kategori_id: kategoriId,
        nama: nama.trim(),
        alamat: alamat.trim(),
        link_gmaps: linkGmaps.trim() || null,
        deskripsi: deskripsi.trim() || null,
        htm: Math.max(0, Number(htm) || 0),
        rating: parsedRating !== null && !Number.isNaN(parsedRating) ? parsedRating : null,
        fasilitas_ids: selectedFacilities,
        existing_foto: existingFoto,
        deleted_foto_ids: deletedFotoIds,
        new_foto_files: newFotoFiles,
        new_foto_urls: newFotoUrls,
      });

      if (result.ok) {
        setIsCreating(false);
        setEditing(null);
      } else {
        setFormError(result.error ?? 'Gagal menyimpan data tempat wisata.');
        setFieldErrors(result.fieldErrors ?? {});
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteDestination(deleteTarget.id);
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return destinations.filter((d) => {
      if (q && !d.nama.toLowerCase().includes(q) && !d.alamat.toLowerCase().includes(q)) {
        return false;
      }
      if (cityFilter && d.kota_id !== cityFilter) return false;
      if (catFilter && d.kategori_id !== catFilter) return false;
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
                {editing ? `Edit Destinasi: ${editing.nama}` : 'Tambah Destinasi Wisata Baru'}
              </h2>
              <p className="text-body-md text-light-outline mt-0.5">
                Lengkapi informasi destinasi sesuai struktur database, fasilitas, serta galeri foto
              </p>
            </div>
            <button
              type="button"
              disabled={submitting}
              onClick={handleRequestCancelForm}
              className="px-3.5 py-2 rounded-md border border-light-outline-variant hover:bg-light-surface-container-low text-label-md font-semibold text-light-on-surface-variant inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[17px]">arrow_back</span>
              <span>Kembali ke Daftar</span>
            </button>
          </div>

          {formError && (
            <div className="p-3.5 rounded-lg bg-error-container text-on-error-container text-body-md font-medium">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="md:col-span-2">
                <label className="block text-label-md font-semibold text-light-on-surface mb-1.5">
                  Nama Destinasi *
                </label>
                <input
                  type="text"
                  required
                  maxLength={255}
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Contoh: Kawah Putih Ciwidey"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
                {fieldErrors.nama?.[0] && (
                  <p className="mt-1 text-label-sm text-error">{fieldErrors.nama[0]}</p>
                )}
              </div>

              <div>
                <label className="block text-label-md font-semibold text-light-on-surface mb-1.5">
                  Kota *
                </label>
                <div className="relative">
                  <select
                    required
                    value={kotaId}
                    onChange={(e) => setKotaId(e.target.value)}
                    className="w-full px-3.5 py-2.5 pr-9 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface appearance-none focus:outline-none focus:ring-2 focus:ring-light-primary"
                  >
                    <option value="">Pilih Kota</option>
                    {cities.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nama_kota}
                      </option>
                    ))}
                  </select>
                  <span className="material-symbols-outlined text-[18px] text-light-outline absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    expand_more
                  </span>
                </div>
                {fieldErrors.kota_id?.[0] && (
                  <p className="mt-1 text-label-sm text-error">{fieldErrors.kota_id[0]}</p>
                )}
              </div>

              <div>
                <label className="block text-label-md font-semibold text-light-on-surface mb-1.5">
                  Kategori *
                </label>
                <div className="relative">
                  <select
                    required
                    value={kategoriId}
                    onChange={(e) => setKategoriId(e.target.value)}
                    className="w-full px-3.5 py-2.5 pr-9 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface appearance-none focus:outline-none focus:ring-2 focus:ring-light-primary"
                  >
                    <option value="">Pilih Kategori</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.nama_kategori}
                      </option>
                    ))}
                  </select>
                  <span className="material-symbols-outlined text-[18px] text-light-outline absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    expand_more
                  </span>
                </div>
                {fieldErrors.kategori_id?.[0] && (
                  <p className="mt-1 text-label-sm text-error">{fieldErrors.kategori_id[0]}</p>
                )}
              </div>

              <div>
                <label className="block text-label-md font-semibold text-light-on-surface mb-1.5">
                  Alamat Lengkap *
                </label>
                <input
                  type="text"
                  required
                  value={alamat}
                  onChange={(e) => setAlamat(e.target.value)}
                  placeholder="Jl. Raya Soreang - Ciwidey Km. 25, Bandung"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
                {fieldErrors.alamat?.[0] && (
                  <p className="mt-1 text-label-sm text-error">{fieldErrors.alamat[0]}</p>
                )}
              </div>

              <div>
                <label className="block text-label-md font-semibold text-light-on-surface mb-1.5">
                  Link Google Maps (Opsional)
                </label>
                <input
                  type="url"
                  value={linkGmaps}
                  onChange={(e) => setLinkGmaps(e.target.value)}
                  placeholder="https://maps.google.com/?q=..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
                {fieldErrors.link_gmaps?.[0] && (
                  <p className="mt-1 text-label-sm text-error">{fieldErrors.link_gmaps[0]}</p>
                )}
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
                    required
                    min={0}
                    value={htm}
                    onChange={(e) => setHtm(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-light-outline-variant text-body-md text-light-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                </div>
                {fieldErrors.htm?.[0] && (
                  <p className="mt-1 text-label-sm text-error">{fieldErrors.htm[0]}</p>
                )}
              </div>

              <div>
                <label className="block text-label-md font-semibold text-light-on-surface mb-1.5">
                  Rating (0.0 – 5.0, Opsional)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="5"
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                  placeholder="Contoh: 4.7"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant text-body-md text-light-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
                {fieldErrors.rating?.[0] && (
                  <p className="mt-1 text-label-sm text-error">{fieldErrors.rating[0]}</p>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-label-md font-semibold text-light-on-surface mb-1.5">
                  Deskripsi Destinasi (Opsional)
                </label>
                <textarea
                  rows={3}
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  placeholder="Tuliskan deskripsi lengkap destinasi wisata..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
                {fieldErrors.deskripsi?.[0] && (
                  <p className="mt-1 text-label-sm text-error">{fieldErrors.deskripsi[0]}</p>
                )}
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
                      <span className="truncate">{fac.nama_fasilitas}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Galeri Foto Destinasi */}
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-label-md font-semibold text-light-on-surface">
                  Galeri Foto Destinasi (foto_tempat_wisata)
                </h3>
                <span className="text-label-sm text-light-outline">
                  Format JPG/PNG/WEBP, maks. 2MB per foto atau masukkan URL gambar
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

              {/* Tambah Foto via URL */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
                <input
                  type="url"
                  value={newPhotoUrl}
                  onChange={(e) => setNewPhotoUrl(e.target.value)}
                  placeholder="Atau tempel URL foto (https://...)"
                  className="md:col-span-6 px-3.5 py-2 rounded-lg border border-light-outline-variant text-body-md text-light-on-surface"
                />
                <input
                  type="text"
                  value={newPhotoCaption}
                  onChange={(e) => setNewPhotoCaption(e.target.value)}
                  placeholder="Keterangan foto (opsional)"
                  className="md:col-span-4 px-3.5 py-2 rounded-lg border border-light-outline-variant text-body-md text-light-on-surface"
                />
                <button
                  type="button"
                  onClick={handleAddPhotoUrl}
                  className="md:col-span-2 px-3.5 py-2 rounded-lg border border-light-primary text-light-primary hover:bg-light-primary-container/40 text-label-md font-semibold transition-colors"
                >
                  + Tambah URL
                </button>
              </div>

              {photos.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {photos.map((photo, idx) => {
                    const key = photo.kind === 'existing' ? `ex-${photo.id}` : photo.key;
                    const previewSrc =
                      photo.kind === 'file' ? photo.previewUrl : photo.url_foto;
                    const label =
                      photo.kind === 'file'
                        ? `${photo.file.name} (${photo.sizeLabel})`
                        : photo.kind === 'existing'
                          ? `Foto #${photo.id}`
                          : 'Foto URL baru';

                    return (
                      <div
                        key={key}
                        className="flex items-start gap-3.5 p-3.5 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest"
                      >
                        <div className="w-28 h-20 rounded-lg overflow-hidden bg-light-surface-container-low border border-light-outline-variant/60 shrink-0">
                          <SafeImage
                            src={previewSrc}
                            alt={photo.keterangan || nama || 'Foto destinasi'}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-label-md font-mono text-light-on-surface-variant truncate">
                              {label}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemovePhoto(idx)}
                              className="text-error hover:bg-error-container/50 rounded p-0.5 shrink-0 transition-colors"
                              aria-label="Hapus foto"
                            >
                              <span className="material-symbols-outlined text-[16px]">close</span>
                            </button>
                          </div>
                          <input
                            type="text"
                            value={photo.keterangan}
                            onChange={(e) => {
                              const val = e.target.value;
                              setPhotos((prev) =>
                                prev.map((p, i) => (i === idx ? { ...p, keterangan: val } : p)),
                              );
                            }}
                            placeholder="Keterangan foto (opsional)..."
                            className="w-full px-3 py-1.5 rounded-md border border-light-outline-variant text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-light-outline-variant">
              <button
                type="button"
                disabled={submitting}
                onClick={handleRequestResetForm}
                className="px-4 py-2.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-label-lg font-semibold text-light-on-surface transition-colors disabled:opacity-50"
              >
                Reset Formulir
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-md bg-light-primary hover:bg-light-on-primary-container text-light-on-primary text-label-lg font-semibold inline-flex items-center gap-2 transition-colors disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[18px]">check_circle</span>
                <span>{submitting ? 'Menyimpan...' : 'Simpan Destinasi'}</span>
              </button>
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
                placeholder="Cari nama atau alamat destinasi..."
                className="px-3.5 py-2 rounded-md border border-light-outline-variant text-body-md"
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
                    {c.nama_kota}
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
                    {cat.nama_kategori}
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

          {destinationsError && (
            <div className="p-3.5 rounded-lg bg-error-container/70 text-on-error-container text-body-md flex items-center justify-between gap-3">
              <span>{destinationsError}</span>
              <button
                type="button"
                onClick={() => void refreshDestinations()}
                className="px-3 py-1 rounded-md bg-error text-on-error text-label-md font-semibold whitespace-nowrap"
              >
                Muat Ulang
              </button>
            </div>
          )}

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
                  {destinationsLoading && destinations.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-light-outline">
                        Memuat data tempat wisata dari server...
                      </td>
                    </tr>
                  ) : paginated.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-light-outline">
                        Tidak ada destinasi yang sesuai filter.
                      </td>
                    </tr>
                  ) : (
                    paginated.map((dest) => {
                      const city = getCity(dest.kota_id);
                      const cat = getCategory(dest.kategori_id);
                      return (
                        <tr key={dest.id} className="hover:bg-light-surface-container-low/40">
                          <td className="py-3 px-4">
                            <div className="w-16 h-11 rounded overflow-hidden border border-light-outline-variant">
                              <SafeImage
                                src={dest.foto[0]?.url_foto}
                                alt={dest.nama}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-light-on-surface">{dest.nama}</div>
                            <div className="text-label-sm text-light-outline">
                              {(dest.foto ?? []).length} foto • {(dest.fasilitas_ids ?? []).length}{' '}
                              fasilitas
                            </div>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            {city?.nama_kota ?? '-'}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className="px-2.5 py-0.5 rounded bg-light-primary-container text-light-on-primary-container text-label-sm font-semibold">
                              {cat?.nama_kategori ?? '-'}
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
                              {dest.rating !== null ? dest.rating.toFixed(1) : '-'}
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

      <CancelFormConfirmModal
        open={cancelFormConfirmOpen}
        mode={editing ? 'edit' : 'create'}
        entityLabel="Destinasi Wisata"
        onContinueEditing={() => setCancelFormConfirmOpen(false)}
        onConfirmCancel={handleConfirmCancelForm}
      />

      <CancelFormConfirmModal
        open={resetFormConfirmOpen}
        action="reset"
        mode={editing ? 'edit' : 'create'}
        entityLabel="Destinasi Wisata"
        onContinueEditing={() => setResetFormConfirmOpen(false)}
        onConfirmCancel={handleConfirmResetForm}
      />

      {/* Delete Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/60 p-4">
          <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-title-lg font-bold text-light-on-surface">
              Hapus Destinasi Wisata?
            </h3>
            <p className="text-body-md text-light-on-surface-variant">
              Destinasi <strong>{deleteTarget.nama}</strong> akan dihapus permanen jika tidak sedang
              digunakan dalam rute paket wisata aktif.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-md border border-light-outline-variant text-label-lg font-semibold disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="px-4 py-2 rounded-md bg-error text-on-error text-label-lg font-semibold disabled:opacity-50"
              >
                {deleting ? 'Menghapus...' : 'Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
