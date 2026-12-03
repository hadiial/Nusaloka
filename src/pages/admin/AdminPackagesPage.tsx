import React, { useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { useApp } from '../../context/AppContext';
import { IMAGES } from '../../data/seedData';
import { PackageItineraryStop, TourPackage } from '../../types';
import { formatDateId, formatRupiah } from '../../utils/formatters';

export const AdminPackagesPage: React.FC = () => {
  const {
    packages,
    guides,
    cities,
    destinations,
    getGuide,
    getDestination,
    savePackage,
    deletePackage,
  } = useApp();

  const [editing, setEditing] = useState<TourPackage | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TourPackage | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  // Form fields
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [cityId, setCityId] = useState(cities[0]?.id ?? '');
  const [guideId, setGuideId] = useState(guides[0]?.id ?? '');
  const [startDate, setStartDate] = useState('2026-07-10');
  const [endDate, setEndDate] = useState('2026-07-12');
  const [durationLabel, setDurationLabel] = useState('3 Hari 2 Malam');
  const [pricePerPerson, setPricePerPerson] = useState('2500000');
  const [totalQuota, setTotalQuota] = useState('15');
  const [remainingQuota, setRemainingQuota] = useState('15');
  const [coverUrl, setCoverUrl] = useState(IMAGES.labuanBajo);
  const [description, setDescription] = useState('');
  const [inclusionsText, setInclusionsText] = useState(
    'Penginapan hotel berbintang\nTransportasi lokal ber-AC\nPemandu wisata berlisensi',
  );
  const [itinerary, setItinerary] = useState<PackageItineraryStop[]>([]);

  // Itinerary stop adder
  const [pickDestId, setPickDestId] = useState(destinations[0]?.id ?? '');
  const [pickDayLabel, setPickDayLabel] = useState('Hari 1');
  const [pickNote, setPickNote] = useState('');
  const [formError, setFormError] = useState('');

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setSubtitle('');
    setCityId(cities[0]?.id ?? '');
    setGuideId(guides[0]?.id ?? '');
    setStartDate('2026-07-10');
    setEndDate('2026-07-12');
    setDurationLabel('3 Hari 2 Malam');
    setPricePerPerson('2500000');
    setTotalQuota('15');
    setRemainingQuota('15');
    setCoverUrl(IMAGES.labuanBajo);
    setDescription('');
    setInclusionsText(
      'Penginapan hotel berbintang\nTransportasi lokal ber-AC\nPemandu wisata berlisensi',
    );
    setItinerary([]);
    setFormError('');
    setShowForm(true);
  };

  const openEdit = (pkg: TourPackage) => {
    setEditing(pkg);
    setTitle(pkg.title);
    setSubtitle(pkg.subtitle);
    setCityId(pkg.cityId);
    setGuideId(pkg.guideId);
    setStartDate(pkg.startDate);
    setEndDate(pkg.endDate);
    setDurationLabel(pkg.durationLabel);
    setPricePerPerson(String(pkg.pricePerPerson));
    setTotalQuota(String(pkg.totalQuota));
    setRemainingQuota(String(pkg.remainingQuota));
    setCoverUrl(pkg.coverUrl);
    setDescription(pkg.description);
    setInclusionsText(pkg.inclusions.join('\n'));
    setItinerary(pkg.itinerary.map((stop) => ({ ...stop })));
    setFormError('');
    setShowForm(true);
  };

  const addItineraryStop = () => {
    if (!pickDestId) return;
    setItinerary((prev) => [
      ...prev,
      {
        destinationId: pickDestId,
        dayLabel: pickDayLabel.trim() || `Hari ${prev.length + 1}`,
        activityNote:
          pickNote.trim() ||
          `Kunjungan wisata ke ${getDestination(pickDestId)?.name ?? 'destinasi'}.`,
      },
    ]);
    setPickNote('');
  };

  const moveStop = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= itinerary.length) return;
    const copy = [...itinerary];
    const [removed] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, removed);
    setItinerary(copy);
  };

  const handleDropStop = (targetIdx: number) => {
    if (dragIdx === null || dragIdx === targetIdx) return;
    const copy = [...itinerary];
    const [dragged] = copy.splice(dragIdx, 1);
    copy.splice(targetIdx, 0, dragged);
    setItinerary(copy);
    setDragIdx(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setFormError('Nama paket wisata dan deskripsi wajib diisi.');
      return;
    }
    const parsedTotal = Math.max(1, Number(totalQuota) || 10);
    const parsedRemaining = editing
      ? Math.min(parsedTotal, Math.max(0, Number(remainingQuota) || 0))
      : parsedTotal;

    savePackage({
      id: editing?.id,
      title: title.trim(),
      subtitle: subtitle.trim() || title.trim(),
      cityId,
      guideId,
      startDate,
      endDate,
      durationLabel: durationLabel.trim() || '3 Hari 2 Malam',
      pricePerPerson: Math.max(0, Number(pricePerPerson) || 0),
      totalQuota: parsedTotal,
      remainingQuota: parsedRemaining,
      coverUrl: coverUrl.trim() || IMAGES.labuanBajo,
      description: description.trim(),
      inclusions: inclusionsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      exclusions: editing?.exclusions ?? ['Tiket pesawat pulang-pergi', 'Pengeluaran pribadi'],
      itinerary,
    });
    setShowForm(false);
    setEditing(null);
  };

  return (
    <AdminLayout
      title="Kelola Paket Wisata"
      subtitle="Atur jadwal keberangkatan, kuota peserta, pemandu, dan urutan destinasi itinerary"
    >
      {showForm ? (
        <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-6 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-light-outline-variant">
            <h2 className="text-title-lg font-bold text-light-on-surface">
              {editing ? `Edit Paket: ${editing.title}` : 'Tambah Paket Wisata Baru'}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-md border border-light-outline-variant text-label-lg font-semibold"
            >
              Kembali ke Daftar
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {formError && (
              <div className="p-3 rounded-md bg-error-container text-on-error-container text-body-md">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-label-md text-light-on-surface-variant mb-1.5">
                  Nama Paket Wisata *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: 3D2N Eksplorasi Raja Ampat"
                  className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant text-body-md"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-label-md text-light-on-surface-variant mb-1.5">
                  Ringkasan Singkat (Subjudul)
                </label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant text-body-md"
                />
              </div>

              <div>
                <label className="block text-label-md text-light-on-surface-variant mb-1.5">
                  Kota Tujuan
                </label>
                <select
                  value={cityId}
                  onChange={(e) => setCityId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant text-body-md"
                >
                  {cities.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-label-md text-light-on-surface-variant mb-1.5">
                  Tour Guide Pemandu
                </label>
                <select
                  value={guideId}
                  onChange={(e) => setGuideId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant text-body-md"
                >
                  {guides.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name} ({g.specialty})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-label-md text-light-on-surface-variant mb-1.5">
                  Tanggal Mulai
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant text-body-md"
                />
              </div>

              <div>
                <label className="block text-label-md text-light-on-surface-variant mb-1.5">
                  Tanggal Selesai
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant text-body-md"
                />
              </div>

              <div>
                <label className="block text-label-md text-light-on-surface-variant mb-1.5">
                  Harga per Wisatawan (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  value={pricePerPerson}
                  onChange={(e) => setPricePerPerson(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant text-body-md tabular-nums"
                />
              </div>

              <div>
                <label className="block text-label-md text-light-on-surface-variant mb-1.5">
                  Durasi Label
                </label>
                <input
                  type="text"
                  value={durationLabel}
                  onChange={(e) => setDurationLabel(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant text-body-md"
                />
              </div>

              <div>
                <label className="block text-label-md text-light-on-surface-variant mb-1.5">
                  Kuota Total
                </label>
                <input
                  type="number"
                  min={1}
                  value={totalQuota}
                  onChange={(e) => setTotalQuota(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant text-body-md tabular-nums"
                />
              </div>

              <div>
                <label className="block text-label-md text-light-on-surface-variant mb-1.5">
                  Sisa Kuota (Read-only)
                </label>
                <input
                  type="text"
                  readOnly
                  value={editing ? `${remainingQuota} kursi tersisa` : `${totalQuota} kursi`}
                  className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant bg-light-surface-container-low text-body-md text-light-on-surface-variant tabular-nums"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-label-md text-light-on-surface-variant mb-1.5">
                  Deskripsi Paket *
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant text-body-md"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-label-md text-light-on-surface-variant mb-1.5">
                  Fasilitas Termasuk (1 baris per poin)
                </label>
                <textarea
                  rows={3}
                  value={inclusionsText}
                  onChange={(e) => setInclusionsText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant text-body-md"
                />
              </div>
            </div>

            {/* Sortable Destination Itinerary Picker */}
            <div className="p-5 rounded-lg bg-light-surface-container-low border border-light-outline-variant space-y-4">
              <div>
                <h3 className="text-title-md font-bold text-light-on-surface">
                  Urutan Destinasi Perjalanan (Drag &amp; Drop atau Naik/Turun)
                </h3>
                <p className="text-label-md text-light-outline">
                  Tambahkan destinasi ke rencana perjalanan dan seret kartu untuk mengubah urutan.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                <select
                  value={pickDestId}
                  onChange={(e) => setPickDestId(e.target.value)}
                  className="md:col-span-4 px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-body-md"
                >
                  {destinations.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={pickDayLabel}
                  onChange={(e) => setPickDayLabel(e.target.value)}
                  placeholder="Hari 1"
                  className="md:col-span-2 px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-body-md"
                />
                <input
                  type="text"
                  value={pickNote}
                  onChange={(e) => setPickNote(e.target.value)}
                  placeholder="Aktivitas di destinasi..."
                  className="md:col-span-4 px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-body-md"
                />
                <button
                  type="button"
                  onClick={addItineraryStop}
                  className="md:col-span-2 px-3 py-2 rounded-md bg-light-primary text-light-on-primary text-label-md font-semibold"
                >
                  + Tambah Rute
                </button>
              </div>

              {itinerary.length === 0 ? (
                <div className="p-4 rounded-md border border-dashed border-light-outline-variant text-center text-body-md text-light-outline">
                  Belum ada rute destinasi ditambahkan.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {itinerary.map((stop, idx) => {
                    const dest = getDestination(stop.destinationId);
                    return (
                      <div
                        key={`${stop.destinationId}-${idx}`}
                        draggable
                        onDragStart={() => setDragIdx(idx)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => handleDropStop(idx)}
                        className="flex items-center gap-3 p-3.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant shadow-xs cursor-grab active:cursor-grabbing"
                      >
                        <span className="material-symbols-outlined text-[20px] text-light-outline">
                          drag_indicator
                        </span>
                        <div className="w-7 h-7 rounded-full bg-light-primary text-light-on-primary text-label-md font-bold flex items-center justify-center shrink-0 tabular-nums">
                          {idx + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-light-primary-container text-light-on-primary-container text-label-sm font-semibold">
                              {stop.dayLabel}
                            </span>
                            <span className="font-bold text-light-on-surface truncate">
                              {dest?.name ?? 'Destinasi'}
                            </span>
                          </div>
                          <p className="text-label-md text-light-on-surface-variant truncate mt-0.5">
                            {stop.activityNote}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveStop(idx, -1)}
                            className="p-1.5 rounded border border-light-outline-variant disabled:opacity-40 hover:bg-light-surface-container-low"
                            aria-label="Naikkan urutan"
                          >
                            <span className="material-symbols-outlined text-[17px]">
                              arrow_upward
                            </span>
                          </button>
                          <button
                            type="button"
                            disabled={idx === itinerary.length - 1}
                            onClick={() => moveStop(idx, 1)}
                            className="p-1.5 rounded border border-light-outline-variant disabled:opacity-40 hover:bg-light-surface-container-low"
                            aria-label="Turunkan urutan"
                          >
                            <span className="material-symbols-outlined text-[17px]">
                              arrow_downward
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setItinerary((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="p-1.5 rounded border border-error/40 text-error hover:bg-error-container/40"
                            aria-label="Hapus rute"
                          >
                            <span className="material-symbols-outlined text-[17px]">delete</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-5 py-2.5 rounded-md border border-light-outline-variant text-label-lg font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-md bg-light-primary hover:bg-light-on-primary-container text-light-on-primary text-label-lg font-semibold"
              >
                {editing ? 'Simpan Perubahan' : 'Simpan Paket'}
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

          <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant text-label-md text-light-on-surface-variant">
                  <tr>
                    <th className="py-3.5 px-4 font-semibold">Nama Paket</th>
                    <th className="py-3.5 px-4 font-semibold">Tour Guide</th>
                    <th className="py-3.5 px-4 font-semibold">Tanggal Mulai - Selesai</th>
                    <th className="py-3.5 px-4 font-semibold">Harga Satuan</th>
                    <th className="py-3.5 px-4 font-semibold">Kuota Total</th>
                    <th className="py-3.5 px-4 font-semibold">Sisa Kuota</th>
                    <th className="py-3.5 px-4 font-semibold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant text-body-md">
                  {packages.map((pkg) => {
                    const guide = getGuide(pkg.guideId);
                    return (
                      <tr key={pkg.id} className="hover:bg-light-surface-container-low/40">
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-light-on-surface">{pkg.title}</div>
                          <div className="text-label-sm text-light-outline">
                            {pkg.itinerary.length} destinasi rute • {pkg.durationLabel}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">{guide?.name ?? '-'}</td>
                        <td className="py-3.5 px-4 whitespace-nowrap tabular-nums">
                          {formatDateId(pkg.startDate)} – {formatDateId(pkg.endDate)}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-light-primary tabular-nums whitespace-nowrap">
                          {formatRupiah(pkg.pricePerPerson)}
                        </td>
                        <td className="py-3.5 px-4 tabular-nums">{pkg.totalQuota}</td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-0.5 rounded text-label-sm font-bold tabular-nums ${
                              pkg.remainingQuota === 0
                                ? 'bg-error-container text-on-error-container'
                                : pkg.remainingQuota <= 3
                                  ? 'bg-warning-container text-on-warning-container'
                                  : 'bg-success-container text-on-success-container'
                            }`}
                          >
                            {pkg.remainingQuota} kursi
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
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/60 p-4">
          <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-title-lg font-bold">Hapus Paket Wisata?</h3>
            <p className="text-body-md text-light-on-surface-variant">
              Paket <strong>{deleteTarget.title}</strong> akan dihapus jika tidak memiliki
              reservasi aktif.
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
                  deletePackage(deleteTarget.id);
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
