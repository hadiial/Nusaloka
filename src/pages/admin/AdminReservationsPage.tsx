import React, { useMemo, useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { useApp } from '../../context/AppContext';
import { Reservation, ReservationStatus } from '../../types';
import { formatDateId, formatDateTimeId, formatRupiah } from '../../utils/formatters';

export const AdminReservationsPage: React.FC = () => {
  const {
    reservations,
    reservationsLoading,
    reservationsError,
    refreshReservations,
    packages,
    getPackage,
    cancelReservation,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState<'Semua' | ReservationStatus>('Semua');
  const [packageFilter, setPackageFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string>(reservations[0]?.id ?? '');
  const [cancelTarget, setCancelTarget] = useState<Reservation | null>(null);
  const [processing, setProcessing] = useState(false);

  const pageSize = 10;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reservations.filter((r) => {
      if (statusFilter !== 'Semua' && r.status_reservasi !== statusFilter) return false;
      if (packageFilter && r.paket_wisata_id !== packageFilter) return false;
      if (dateFrom && r.tanggal_kunjungan < dateFrom) return false;
      if (dateTo && r.tanggal_kunjungan > dateTo) return false;
      if (
        q &&
        !String(r.id).includes(q) &&
        !(r.wisatawan?.nama ?? '').toLowerCase().includes(q) &&
        !(r.wisatawan?.email ?? '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [reservations, statusFilter, packageFilter, dateFrom, dateTo, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const inspected = useMemo(
    () => reservations.find((r) => r.id === selectedId) ?? paginated[0] ?? filtered[0] ?? null,
    [reservations, selectedId, paginated, filtered],
  );

  const badgeTone = (status: ReservationStatus) =>
    status === 'confirmed'
      ? 'bg-success-container text-on-success-container'
      : status === 'pending'
        ? 'bg-warning-container text-on-warning-container'
        : 'bg-error-container text-on-error-container';

  const paymentStatusLabel = (res: Reservation) => {
    if (res.pembayaran_simulasi?.status_pembayaran === 'berhasil') return 'Berhasil';
    if (res.pembayaran_simulasi?.status_pembayaran === 'gagal') return 'Gagal';
    if (res.status_reservasi === 'cancelled') return 'Dibatalkan';
    return 'Menunggu Pembayaran';
  };

  const handleCancelConfirm = async () => {
    if (!cancelTarget) return;
    setProcessing(true);
    try {
      await cancelReservation(cancelTarget.id);
    } finally {
      setProcessing(false);
      setCancelTarget(null);
    }
  };

  return (
    <AdminLayout
      title="Kelola Reservasi & Pembayaran"
      subtitle="Pantau transaksi wisatawan, inspeksi detail reservasi, dan kelola pembatalan kuota"
    >
      <div className="space-y-6">
        {/* Filter Bar */}
        <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
          <div>
            <label className="block text-label-sm text-light-outline mb-1">Cari ID / Nama</label>
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="ID atau nama wisatawan..."
              className="w-full px-3 py-2 rounded-md border border-light-outline-variant text-body-md"
            />
          </div>
          <div>
            <label className="block text-label-sm text-light-outline mb-1">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'Semua' | ReservationStatus);
                setPage(1);
              }}
              className="w-full px-3 py-2 rounded-md border border-light-outline-variant text-body-md"
            >
              <option value="Semua">Semua Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <div>
            <label className="block text-label-sm text-light-outline mb-1">Paket Wisata</label>
            <select
              value={packageFilter}
              onChange={(e) => {
                setPackageFilter(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 rounded-md border border-light-outline-variant text-body-md"
            >
              <option value="">Semua Paket</option>
              {packages.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nama_paket}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-label-sm text-light-outline mb-1">Dari Tanggal</label>
            <input
              type="date"
              value={dateFrom}
              max={dateTo || undefined}
              onChange={(e) => {
                setDateFrom(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 rounded-md border border-light-outline-variant text-body-md"
            />
          </div>
          <div>
            <label className="block text-label-sm text-light-outline mb-1">Sampai Tanggal</label>
            <input
              type="date"
              value={dateTo}
              min={dateFrom || undefined}
              onChange={(e) => {
                setDateTo(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 rounded-md border border-light-outline-variant text-body-md"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setStatusFilter('Semua');
              setPackageFilter('');
              setDateFrom('');
              setDateTo('');
              setSearch('');
              setPage(1);
            }}
            className="px-4 py-2 rounded-md border border-light-outline-variant hover:bg-light-surface-container-low text-label-md font-semibold"
          >
            Reset Filter
          </button>
        </div>

        {reservationsError && (
          <div className="p-3.5 rounded-lg bg-error-container/70 text-on-error-container text-body-md flex items-center justify-between gap-3">
            <span>{reservationsError}</span>
            <button
              type="button"
              onClick={() => void refreshReservations()}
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
                  <th className="py-3.5 px-4 font-semibold">ID</th>
                  <th className="py-3.5 px-4 font-semibold">Wisatawan</th>
                  <th className="py-3.5 px-4 font-semibold">Paket Wisata</th>
                  <th className="py-3.5 px-4 font-semibold">Tgl Kunjungan</th>
                  <th className="py-3.5 px-4 font-semibold">Peserta</th>
                  <th className="py-3.5 px-4 font-semibold">Total</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant text-body-md">
                {reservationsLoading && reservations.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-light-outline">
                      Memuat data reservasi dari server...
                    </td>
                  </tr>
                ) : paginated.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-light-outline">
                      Tidak ada data reservasi yang cocok.
                    </td>
                  </tr>
                ) : (
                  paginated.map((res) => {
                    const pkg = getPackage(res.paket_wisata_id);
                    const isSelected = inspected?.id === res.id;
                    return (
                      <tr
                        key={res.id}
                        onClick={() => setSelectedId(res.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-light-primary-container/25'
                            : 'hover:bg-light-surface-container-low/40'
                        }`}
                      >
                        <td className="py-3.5 px-4 font-mono text-label-md font-bold text-light-primary whitespace-nowrap">
                          #{res.id}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold">
                            {res.wisatawan?.nama ?? `Wisatawan #${res.wisatawan_id}`}
                          </div>
                          <div className="text-label-sm text-light-outline">
                            {res.wisatawan?.kontak ?? res.wisatawan?.email ?? '-'}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 max-w-[220px] truncate">
                          {pkg?.nama_paket ?? '-'}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap tabular-nums">
                          {formatDateId(res.tanggal_kunjungan)}
                        </td>
                        <td className="py-3.5 px-4 tabular-nums">{res.kuantitas} org</td>
                        <td className="py-3.5 px-4 font-bold tabular-nums whitespace-nowrap">
                          {formatRupiah(res.total)}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-0.5 rounded text-label-sm font-bold capitalize ${badgeTone(
                              res.status_reservasi,
                            )}`}
                          >
                            {res.status_reservasi}
                          </span>
                        </td>
                        <td
                          className="py-3.5 px-4 text-right whitespace-nowrap space-x-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedId(res.id)}
                            className="px-3 py-1.5 rounded-md border border-light-outline-variant text-label-md font-semibold"
                          >
                            Detail
                          </button>
                          {res.status_reservasi === 'pending' && (
                            <button
                              type="button"
                              onClick={() => setCancelTarget(res)}
                              className="px-3 py-1.5 rounded-md border border-error/40 text-error hover:bg-error-container/40 text-label-md font-semibold"
                            >
                              Batalkan
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="px-4 py-3 border-t border-light-outline-variant bg-light-surface-container-low/50 flex items-center justify-between gap-4 text-label-md text-light-on-surface-variant">
            <span className="tabular-nums">
              Halaman <strong className="text-light-on-surface">{currentPage}</strong> dari{' '}
              <strong className="text-light-on-surface">{totalPages}</strong> ({filtered.length}{' '}
              reservasi)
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

        {/* 3-Column Detail Inspection Panel */}
        {inspected && (
          <section className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-light-outline-variant">
              <div>
                <span className="text-label-md text-light-outline uppercase tracking-wide">
                  Panel Inspeksi Reservasi
                </span>
                <h2 className="text-title-lg font-bold text-light-on-surface font-mono">
                  Reservasi #{inspected.id}
                </h2>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {inspected.status_reservasi === 'pending' && (
                  <button
                    type="button"
                    disabled={processing}
                    onClick={() => setCancelTarget(inspected)}
                    className="px-4 py-2 rounded-md border border-error/40 text-error hover:bg-error-container/40 text-label-md font-semibold disabled:opacity-50"
                  >
                    Batalkan & Kembalikan Kuota
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Column 1 */}
              <div className="p-4 rounded-lg bg-light-surface-container-low space-y-2 text-body-md">
                <h3 className="text-label-lg font-bold text-light-on-surface mb-2 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-light-primary">
                    person
                  </span>
                  <span>Informasi Wisatawan</span>
                </h3>
                <div>
                  <span className="text-label-sm text-light-outline block">Nama Lengkap</span>
                  <span className="font-semibold">
                    {inspected.wisatawan?.nama ?? `Wisatawan #${inspected.wisatawan_id}`}
                  </span>
                </div>
                <div>
                  <span className="text-label-sm text-light-outline block">Email</span>
                  <span>{inspected.wisatawan?.email ?? '-'}</span>
                </div>
                <div>
                  <span className="text-label-sm text-light-outline block">Kontak</span>
                  <span>{inspected.wisatawan?.kontak ?? '-'}</span>
                </div>
              </div>

              {/* Column 2 */}
              <div className="p-4 rounded-lg bg-light-surface-container-low space-y-2 text-body-md">
                <h3 className="text-label-lg font-bold text-light-on-surface mb-2 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-light-primary">
                    confirmation_number
                  </span>
                  <span>Data Reservasi</span>
                </h3>
                <div>
                  <span className="text-label-sm text-light-outline block">Paket Wisata</span>
                  <span className="font-semibold">
                    {getPackage(inspected.paket_wisata_id)?.nama_paket ?? '-'}
                  </span>
                </div>
                <div>
                  <span className="text-label-sm text-light-outline block">Tanggal Kunjungan</span>
                  <span>{formatDateId(inspected.tanggal_kunjungan)}</span>
                </div>
                <div>
                  <span className="text-label-sm text-light-outline block">Jumlah Peserta</span>
                  <span className="tabular-nums font-semibold">{inspected.kuantitas} orang</span>
                </div>
                <div>
                  <span className="text-label-sm text-light-outline block">Status Reservasi</span>
                  <span
                    className={`inline-block mt-0.5 px-2.5 py-0.5 rounded text-label-sm font-bold capitalize ${badgeTone(
                      inspected.status_reservasi,
                    )}`}
                  >
                    {inspected.status_reservasi}
                  </span>
                </div>
              </div>

              {/* Column 3 */}
              <div className="p-4 rounded-lg bg-light-surface-container-low space-y-2 text-body-md">
                <h3 className="text-label-lg font-bold text-light-on-surface mb-2 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-light-primary">
                    payments
                  </span>
                  <span>Simulasi Pembayaran</span>
                </h3>
                <div>
                  <span className="text-label-sm text-light-outline block">Status Pembayaran</span>
                  <span className="font-semibold">{paymentStatusLabel(inspected)}</span>
                </div>
                <div>
                  <span className="text-label-sm text-light-outline block">Metode</span>
                  <span>{inspected.pembayaran_simulasi?.metode_simulasi ?? 'Belum dipilih'}</span>
                </div>
                <div>
                  <span className="text-label-sm text-light-outline block">Total Nominal</span>
                  <span className="text-title-md font-extrabold text-light-primary tabular-nums">
                    {formatRupiah(inspected.pembayaran_simulasi?.nominal ?? inspected.total)}
                  </span>
                </div>
                <div>
                  <span className="text-label-sm text-light-outline block">Waktu Bayar</span>
                  <span>
                    {formatDateTimeId(inspected.pembayaran_simulasi?.waktu_bayar ?? undefined)}
                  </span>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Cancel Modal */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/60 p-4">
          <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-title-lg font-bold">Batalkan Reservasi?</h3>
            <p className="text-body-md text-light-on-surface-variant">
              Membatalkan reservasi <strong>#{cancelTarget.id}</strong> milik{' '}
              <strong>
                {cancelTarget.wisatawan?.nama ?? `Wisatawan #${cancelTarget.wisatawan_id}`}
              </strong>{' '}
              akan secara otomatis mengembalikan <strong>{cancelTarget.kuantitas} kursi</strong> ke
              sisa kuota paket wisata.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                disabled={processing}
                onClick={() => setCancelTarget(null)}
                className="px-4 py-2 rounded-md border border-light-outline-variant text-label-lg font-semibold disabled:opacity-50"
              >
                Kembali
              </button>
              <button
                type="button"
                disabled={processing}
                onClick={() => void handleCancelConfirm()}
                className="px-4 py-2 rounded-md bg-error text-on-error text-label-lg font-semibold disabled:opacity-50"
              >
                {processing ? 'Membatalkan...' : 'Batalkan & Pulihkan Kuota'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};