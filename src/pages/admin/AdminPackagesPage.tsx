import React, { useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { CancelFormConfirmModal } from '../../components/CancelFormConfirmModal';
import { useApp } from '../../context/AppContext';
import { PackageItineraryStop, TourPackage } from '../../types';
import { formatDateId, formatDurationFromDates, formatRupiah } from '../../utils/formatters';

export const AdminPackagesPage: React.FC = () => {
  const {
    packages,
    packagesLoading,
    packagesError,
    refreshPackages,
    guides,
    destinations,
    getCity,
    getGuide,
    getDestination,
    savePackage,
    deletePackage,
  } = useApp();

  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [cancelFormConfirmOpen, setCancelFormConfirmOpen] = useState(false);
  const [editing, setEditing] = useState<TourPackage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TourPackage | null>(null);

  // Form state (hanya kolom yang ada di paket_wisata & paket_wisata_destinasi)
  const [namaPaket, setNamaPaket] = useState('');
  const [tourGuideId, setTourGuideId] = useState(guides[0]?.id ?? '');
  const [tanggalMulai, setTanggalMulai] = useState('');
  const [tanggalSelesai, setTanggalSelesai] = useState('');
  const [hargaSatuan, setHargaSatuan] = useState('500000');
  const [kuotaTotal, setKuotaTotal] = useState('15');
  const [deskripsi, setDeskripsi] = useState('');
  const [destinasiList, setDestinasiList] = useState<PackageItineraryStop[]>([]);
  const [newStopDestId, setNewStopDestId] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const totalPages = Math.max(1, Math.ceil(packages.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedPackages = packages.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const openCreate = () => {
    setEditing(null);
    setIsFormOpen(true);
    setNamaPaket('');
    setTourGuideId(guides[0]?.id ?? '');
    setTanggalMulai('2026-12-20');
    setTanggalSelesai('2026-12-22');
    setHargaSatuan('500000');
    setKuotaTotal('15');
    setDeskripsi('');
    setDestinasiList([]);
    setNewStopDestId('');
    setFormError('');
    setFieldErrors({});
  };

  const openEdit = (pkg: TourPackage) => {
    setEditing(pkg);
    setIsFormOpen(true);
    setNamaPaket(pkg.nama_paket);
    setTourGuideId(pkg.tour_guide_id);
    setTanggalMulai(pkg.tanggal_mulai);
    setTanggalSelesai(pkg.tanggal_selesai);
    setHargaSatuan(String(pkg.harga_satuan));
    setKuotaTotal(String(pkg.kuota_total));
    setDeskripsi(pkg.deskripsi ?? '');
    setDestinasiList(
      (pkg.destinasi ?? []).map((d, idx) => ({
        tempat_wisata_id: d.tempat_wisata_id,
        urutan: idx + 1,
      })),
    );
    setNewStopDestId('');
    setFormError('');
    setFieldErrors({});
  };

  const handleRequestCancelForm = () => {
    if (submitting) return;
    setCancelFormConfirmOpen(true);
  };

  const handleConfirmCancelForm = () => {
    setCancelFormConfirmOpen(false);
    setIsFormOpen(false);
    setEditing(null);
    setFormError('');
    setFieldErrors({});
  };

  const addStop = () => {
    if (!newStopDestId) return;
    if (destinasiList.some((s) => s.tempat_wisata_id === newStopDestId)) {
      setFormError('Destinasi tersebut sudah ada di dalam rute paket.');
      return;
    }
    setFormError('');
    setDestinasiList((prev) => [
      ...prev,
      { tempat_wisata_id: newStopDestId, urutan: prev.length + 1 },
    ]);
    setNewStopDestId('');
  };

  const moveStop = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= destinasiList.length) return;
    setDestinasiList((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return next.map((item, i) => ({ ...item, urutan: i + 1 }));
    });
  };

  const removeStop = (index: number) => {
    setDestinasiList((prev) =>
      prev.filter((_, i) => i !== index).map((item, i) => ({ ...item, urutan: i + 1 })),
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFieldErrors({});

    if (!namaPaket.trim() || !tourGuideId || !tanggalMulai || !tanggalSelesai) {
      setFormError('Nama paket, tour guide, dan tanggal mulai/selesai wajib diisi.');
      return;
    }
    if (tanggalSelesai < tanggalMulai) {
      setFormError('Tanggal selesai tidak boleh lebih awal dari tanggal mulai.');
      return;
    }
    if (destinasiList.length === 0) {
      setFormError('Minimal pilih 1 destinasi wisata dalam rute paket.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await savePackage({
        id: editing?.id,
        tour_guide_id: tourGuideId,
        nama_paket: namaPaket.trim(),
        deskripsi: deskripsi.trim() || null,
        harga_satuan: Math.max(0, Number(hargaSatuan) || 0),
        kuota_total: Math.max(1, Number(kuotaTotal) || 1),
        tanggal_mulai: tanggalMulai,
        tanggal_selesai: tanggalSelesai,
        destinasi: destinasiList.map((s, idx) => ({
          tempat_wisata_id: s.tempat_wisata_id,
          urutan: idx + 1,
        })),
      });

      if (result.ok) {
        setIsFormOpen(false);
        setEditing(null);
      } else {
        setFormError(result.error ?? 'Gagal menyimpan paket wisata.');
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
      await deletePackage(deleteTarget.id);
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  return (
    <AdminLayout
      title="Kelola Paket Wisata"
      subtitle="Atur jadwal keberangkatan, harga satuan, kuota peserta, tour guide, dan urutan destinasi"
    >
      {isFormOpen ? (
        <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-light-outline-variant">
            <h2 className="text-title-lg font-bold">
              {editing ? `Edit Paket: ${editing.nama_paket}` : 'Tambah Paket Wisata Baru'}
            </h2>
            <button
              type="button"
              disabled={submitting}
              onClick={handleRequestCancelForm}
              className="text-label-lg text-light-outline hover:text-light-on-surface disabled:opacity-50"
            >
              ✕ Batal
            </button>
          </div>

          {formError && (
            <div className="p-3 rounded-md bg-error-container text-on-error-container text-body-md font-medium">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-label-md text-light-on-surface-variant mb-1.5">
                  Nama Paket Wisata *
                </label>
                <input
                  type="text"
                  required
                  maxLength={255}
                  value={namaPaket}
                  onChange={(e) => setNamaPaket(e.target.value)}
                  placeholder="Contoh: Jelajah Bandung Selatan & Braga 2H1M"
                  className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant text-body-md"
                />
                {fieldErrors.nama_paket?.[0] && (
                  <p className="mt-1 text-label-sm text-error">{fieldErrors.nama_paket[0]}</p>
                )}
              </div>

              <div>
                <label className="block text-label-md text-light-on-surface-variant mb-1.5">
                  Tour Guide Pemandu *
                </label>
                <select
                  required
                  value={tourGuideId}
                  onChange={(e) => setTourGuideId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant text-body-md"
                >
                  <option value="">Pilih Tour Guide</option>
                  {guides.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.nama}
                      {g.kontak ? ` (${g.kontak})` : ''}
                    </option>
                  ))}
                </select>
                {fieldErrors.tour_guide_id?.[0] && (
                  <p className="mt-1 text-label-sm text-error">{fieldErrors.tour_guide_id[0]}</p>
                )}
              </div>

              <div>
                <label className="block text-label-md text-light-on-surface-variant mb-1.5">
                  Harga Satuan / Orang (Rp) *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={hargaSatuan}
                  onChange={(e) => setHargaSatuan(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant text-body-md tabular-nums"
                />
                {fieldErrors.harga_satuan?.[0] && (
                  <p className="mt-1 text-label-sm text-error">{fieldErrors.harga_satuan[0]}</p>
                )}
              </div>

              <div>
                <label className="block text-label-md text-light-on-surface-variant mb-1.5">
                  Tanggal Mulai *
                </label>
                <input
                  type="date"
                  required
                  value={tanggalMulai}
                  onChange={(e) => setTanggalMulai(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant text-body-md"
                />
                {fieldErrors.tanggal_mulai?.[0] && (
                  <p className="mt-1 text-label-sm text-error">{fieldErrors.tanggal_mulai[0]}</p>
                )}
              </div>

              <div>
                <label className="block text-label-md text-light-on-surface-variant mb-1.5">
                  Tanggal Selesai *
                </label>
                <input
                  type="date"
                  required
                  value={tanggalSelesai}
                  onChange={(e) => setTanggalSelesai(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant text-body-md"
                />
                {fieldErrors.tanggal_selesai?.[0] && (
                  <p className="mt-1 text-label-sm text-error">
                    {fieldErrors.tanggal_selesai[0]}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-label-md text-light-on-surface-variant mb-1.5">
                  Kuota Total (Peserta) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={kuotaTotal}
                  onChange={(e) => setKuotaTotal(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant text-body-md tabular-nums"
                />
                {fieldErrors.kuota_total?.[0] && (
                  <p className="mt-1 text-label-sm text-error">{fieldErrors.kuota_total[0]}</p>
                )}
              </div>

              {editing && (
                <div>
                  <label className="block text-label-md text-light-on-surface-variant mb-1.5">
                    Sisa Kuota Saat Ini (Otomatis dari Sistem)
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={`${editing.sisa_kuota} dari ${editing.kuota_total} kursi`}
                    className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant bg-light-surface-container-low text-body-md text-light-on-surface-variant tabular-nums"
                  />
                </div>
              )}

              <div className="md:col-span-2">
                <label className="block text-label-md text-light-on-surface-variant mb-1.5">
                  Deskripsi Paket (Opsional)
                </label>
                <textarea
                  rows={3}
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  placeholder="Jelaskan ringkasan perjalanan paket wisata..."
                  className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant text-body-md"
                />
              </div>
            </div>

            {/* Rute Destinasi (paket_wisata_destinasi) */}
            <div className="p-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant space-y-4">
              <div>
                <h3 className="text-title-md font-bold text-light-on-surface">
                  Urutan Destinasi (paket_wisata_destinasi) *
                </h3>
                <p className="text-label-md text-light-outline">
                  Pilih destinasi yang dikunjungi dan atur urutannya dengan tombol panah.
                </p>
                {fieldErrors.destinasi?.[0] && (
                  <p className="mt-1 text-label-sm text-error">{fieldErrors.destinasi[0]}</p>
                )}
              </div>

              {destinasiList.length > 0 && (
                <div className="space-y-2">
                  {destinasiList.map((stop, idx) => {
                    const dest = getDestination(stop.tempat_wisata_id);
                    const city = dest ? getCity(dest.kota_id) : undefined;
                    return (
                      <div
                        key={`${stop.tempat_wisata_id}-${idx}`}
                        className="flex items-center gap-3 p-3 rounded-md bg-light-surface-container-lowest border border-light-outline-variant"
                      >
                        <span className="w-7 h-7 rounded-full bg-light-primary text-light-on-primary text-label-md font-bold flex items-center justify-center shrink-0 tabular-nums">
                          {idx + 1}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="text-body-md font-semibold text-light-on-surface truncate">
                            {dest?.nama ?? `Destinasi #${stop.tempat_wisata_id}`}
                          </div>
                          {city && (
                            <div className="text-label-sm text-light-outline">
                              {city.nama_kota}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveStop(idx, -1)}
                            className="p-1.5 rounded border border-light-outline-variant disabled:opacity-30 hover:bg-light-surface-container-low"
                            title="Naikkan urutan"
                          >
                            <span className="material-symbols-outlined text-[16px]">arrow_upward</span>
                          </button>
                          <button
                            type="button"
                            disabled={idx === destinasiList.length - 1}
                            onClick={() => moveStop(idx, 1)}
                            className="p-1.5 rounded border border-light-outline-variant disabled:opacity-30 hover:bg-light-surface-container-low"
                            title="Turunkan urutan"
                          >
                            <span className="material-symbols-outlined text-[16px]">
                              arrow_downward
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => removeStop(idx)}
                            className="p-1.5 rounded border border-error/40 text-error hover:bg-error-container/40"
                            title="Hapus dari rute"
                          >
                            <span className="material-symbols-outlined text-[16px]">delete</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                <div className="sm:col-span-9">
                  <label className="block text-label-sm text-light-outline mb-1">
                    Pilih Destinasi Wisata
                  </label>
                  <select
                    value={newStopDestId}
                    onChange={(e) => setNewStopDestId(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-body-md"
                  >
                    <option value="">-- Pilih Destinasi --</option>
                    {destinations
                      .filter(
                        (d) => !destinasiList.some((stop) => stop.tempat_wisata_id === d.id),
                      )
                      .map((d) => {
                        const city = getCity(d.kota_id);
                        return (
                          <option key={d.id} value={d.id}>
                            {d.nama}
                            {city ? ` (${city.nama_kota})` : ''}
                          </option>
                        );
                      })}
                  </select>
                </div>
                <button
                  type="button"
                  disabled={!newStopDestId}
                  onClick={addStop}
                  className="sm:col-span-3 px-4 py-2 rounded-md bg-light-primary hover:bg-light-on-primary-container text-light-on-primary text-label-md font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  + Tambah ke Rute
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
              <button
                type="button"
                disabled={submitting}
                onClick={handleRequestCancelForm}
                className="px-4 py-2.5 rounded-md border border-light-outline-variant text-label-lg font-semibold disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-md bg-light-primary hover:bg-light-on-primary-container text-light-on-primary text-label-lg font-semibold disabled:opacity-50"
              >
                {submitting ? 'Menyimpan...' : 'Simpan Paket Wisata'}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={openCreate}
              className="px-4 py-2.5 rounded-md bg-light-primary hover:bg-light-on-primary-container text-light-on-primary text-label-lg font-semibold inline-flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[20px]">add</span>
              <span>Tambah Paket Wisata</span>
            </button>
          </div>

          {packagesError && (
            <div className="p-3.5 rounded-lg bg-error-container/70 text-on-error-container text-body-md flex items-center justify-between gap-3">
              <span>{packagesError}</span>
              <button
                type="button"
                onClick={() => void refreshPackages()}
                className="px-3 py-1 rounded-md bg-error text-on-error text-label-md font-semibold whitespace-nowrap"
              >
                Muat Ulang
              </button>
            </div>
          )}

          <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant text-label-md text-light-on-surface-variant">
                  <tr>
                    <th className="py-3.5 px-4 font-semibold">Nama Paket</th>
                    <th className="py-3.5 px-4 font-semibold">Tour Guide</th>
                    <th className="py-3.5 px-4 font-semibold">Tanggal Mulai – Selesai</th>
                    <th className="py-3.5 px-4 font-semibold">Harga Satuan</th>
                    <th className="py-3.5 px-4 font-semibold">Kuota Total</th>
                    <th className="py-3.5 px-4 font-semibold">Sisa Kuota</th>
                    <th className="py-3.5 px-4 font-semibold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant text-body-md">
                  {packagesLoading && packages.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-light-outline">
                        Memuat data paket wisata dari server...
                      </td>
                    </tr>
                  ) : paginatedPackages.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-light-outline">
                        Belum ada data paket wisata.
                      </td>
                    </tr>
                  ) : (
                    paginatedPackages.map((pkg) => {
                      const guide = getGuide(pkg.tour_guide_id);
                      const durationLabel = formatDurationFromDates(
                        pkg.tanggal_mulai,
                        pkg.tanggal_selesai,
                      );
                      return (
                        <tr key={pkg.id} className="hover:bg-light-surface-container-low/40">
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-light-on-surface">
                              {pkg.nama_paket}
                            </div>
                            <div className="text-label-sm text-light-outline">
                              {(pkg.destinasi ?? []).length} destinasi rute • {durationLabel}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">{guide?.nama ?? '-'}</td>
                          <td className="py-3.5 px-4 whitespace-nowrap tabular-nums">
                            {formatDateId(pkg.tanggal_mulai)} – {formatDateId(pkg.tanggal_selesai)}
                          </td>
                          <td className="py-3.5 px-4 font-bold text-light-primary tabular-nums whitespace-nowrap">
                            {formatRupiah(pkg.harga_satuan)}
                          </td>
                          <td className="py-3.5 px-4 tabular-nums">{pkg.kuota_total}</td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span
                              className={`px-2.5 py-0.5 rounded text-label-sm font-bold tabular-nums ${
                                pkg.sisa_kuota === 0
                                  ? 'bg-error-container text-on-error-container'
                                  : pkg.sisa_kuota <= 3
                                    ? 'bg-warning-container text-on-warning-container'
                                    : 'bg-success-container text-on-success-container'
                              }`}
                            >
                              {pkg.sisa_kuota} kursi
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                            <button
                              type="button"
                              onClick={() => openEdit(pkg)}
                              className="px-3 py-1.5 rounded-md border border-light-outline-variant hover:bg-light-surface-container-low text-label-md font-semibold"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(pkg)}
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

            <div className="px-4 py-3 border-t border-light-outline-variant bg-light-surface-container-low/50 flex items-center justify-between gap-4 text-label-md text-light-on-surface-variant">
              <span className="tabular-nums">
                Halaman <strong className="text-light-on-surface">{currentPage}</strong> dari{' '}
                <strong className="text-light-on-surface">{totalPages}</strong> ({packages.length}{' '}
                paket wisata)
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
        entityLabel="Paket Wisata"
        onContinueEditing={() => setCancelFormConfirmOpen(false)}
        onConfirmCancel={handleConfirmCancelForm}
      />

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/60 p-4">
          <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-title-lg font-bold text-light-on-surface">Hapus Paket Wisata?</h3>
            <p className="text-body-md text-light-on-surface-variant">
              Paket <strong>{deleteTarget.nama_paket}</strong> akan dihapus jika belum memiliki
              riwayat reservasi.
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