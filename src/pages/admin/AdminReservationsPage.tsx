import React, { useMemo, useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { useApp } from '../../context/AppContext';
import { Reservation, ReservationStatus } from '../../types';
import { formatDateId, formatDateTimeId, formatRupiah } from '../../utils/formatters';

export const AdminReservationsPage: React.FC = () => {
  const {
    reservations,
    packages,
    getPackage,
    confirmReservationPayment,
    cancelReservation,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState<'Semua' | ReservationStatus>('Semua');
  const [packageFilter, setPackageFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>(reservations[0]?.id ?? '');
  const [cancelTarget, setCancelTarget] = useState<Reservation | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reservations.filter((r) => {
      if (statusFilter !== 'Semua' && r.reservationStatus !== statusFilter) return false;
      if (packageFilter && r.packageId !== packageFilter) return false;
      if (dateFilter && r.visitDate !== dateFilter) return false;
      if (
        q &&
        !r.bookingCode.toLowerCase().includes(q) &&
        !r.touristName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [reservations, statusFilter, packageFilter, dateFilter, search]);

  const inspected = useMemo(
    () => reservations.find((r) => r.id === selectedId) ?? filtered[0] ?? null,
    [reservations, selectedId, filtered],
  );

  const badgeTone = (status: ReservationStatus) =>
    status === 'Confirmed'
      ? 'bg-success-container text-on-success-container'
      : status === 'Pending'
        ? 'bg-warning-container text-on-warning-container'
        : 'bg-error-container text-on-error-container';

  return (
    <AdminLayout
      title="Kelola Reservasi & Pembayaran"
      subtitle="Pantau transaksi wisatawan, inspeksi detail reservasi, dan kelola pembatalan kuota"
    >
      <div className="space-y-6">
        {/* Filter Bar */}
        <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div>
            <label className="block text-label-sm text-light-outline mb-1">Cari Kode / Nama</label>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="NLK-... atau Sinta"
              className="w-full px-3 py-2 rounded-md border border-light-outline-variant text-body-md"
            />
          </div>
          <div>
            <label className="block text-label-sm text-light-outline mb-1">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'Semua' | ReservationStatus)}
              className="w-full px-3 py-2 rounded-md border border-light-outline-variant text-body-md"
            >
              <option value="Semua">Semua Status</option>
              <option value="Pending">Pending</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
          <div>
            <label className="block text-label-sm text-light-outline mb-1">Paket Wisata</label>
            <select
              value={packageFilter}
              onChange={(e) => setPackageFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-light-outline-variant text-body-md"
            >
              <option value="">Semua Paket</option>
              {packages.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-label-sm text-light-outline mb-1">
              Tanggal Kunjungan
            </label>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-light-outline-variant text-body-md"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setStatusFilter('Semua');
              setPackageFilter('');
              setDateFilter('');
              setSearch('');
            }}
            className="px-4 py-2 rounded-md border border-light-outline-variant hover:bg-light-surface-container-low text-label-md font-semibold"
          >
            Reset Filter
          </button>
        </div>

        {/* Table */}
        <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant text-label-md text-light-on-surface-variant">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">Kode Booking</th>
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
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-light-outline">
                      Tidak ada data reservasi yang cocok.
                    </td>
                  </tr>
                ) : (
                  filtered.map((res) => {
                    const pkg = getPackage(res.packageId);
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
                          {res.bookingCode}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold">{res.touristName}</div>
                          <div className="text-label-sm text-light-outline">{res.touristPhone}</div>
                        </td>
                        <td className="py-3.5 px-4 max-w-[220px] truncate">{pkg?.title ?? '-'}</td>
                        <td className="py-3.5 px-4 whitespace-nowrap tabular-nums">
                          {formatDateId(res.visitDate)}
                        </td>
                        <td className="py-3.5 px-4 tabular-nums">{res.peopleCount} org</td>
                        <td className="py-3.5 px-4 font-bold tabular-nums whitespace-nowrap">
                          {formatRupiah(res.totalPrice)}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-0.5 rounded text-label-sm font-bold ${badgeTone(
                              res.reservationStatus,
                            )}`}
                          >
                            {res.reservationStatus}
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
                          {res.reservationStatus !== 'Cancelled' && (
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
                  {inspected.bookingCode}
                </h2>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {inspected.reservationStatus === 'Pending' && (
                  <button
                    type="button"
                    onClick={() =>
                      confirmReservationPayment(
                        inspected.id,
                        inspected.paymentMethod ?? 'Transfer Bank',
                      )
                    }
                    className="px-4 py-2 rounded-md bg-light-primary text-light-on-primary text-label-md font-semibold"
                  >
                    Tandai Lunas (Confirmed)
                  </button>
                )}
                {inspected.reservationStatus !== 'Cancelled' && (
                  <button
                    type="button"
                    onClick={() => setCancelTarget(inspected)}
                    className="px-4 py-2 rounded-md border border-error/40 text-error hover:bg-error-container/40 text-label-md font-semibold"
                  >
                    Batalkan &amp; Kembalikan Kuota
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
                  <span className="font-semibold">{inspected.touristName}</span>
                </div>
                <div>
                  <span className="text-label-sm text-light-outline block">Email</span>
                  <span>{inspected.touristEmail}</span>
                </div>
                <div>
                  <span className="text-label-sm text-light-outline block">No. Telepon</span>
                  <span>{inspected.touristPhone}</span>
                </div>
                <div>
                  <span className="text-label-sm text-light-outline block">Catatan</span>
                  <span>{inspected.notes ?? '-'}</span>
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
                    {getPackage(inspected.packageId)?.title ?? '-'}
                  </span>
                </div>
                <div>
                  <span className="text-label-sm text-light-outline block">Tanggal Kunjungan</span>
                  <span>{formatDateId(inspected.visitDate)}</span>
                </div>
                <div>
                  <span className="text-label-sm text-light-outline block">Jumlah Peserta</span>
                  <span className="tabular-nums font-semibold">{inspected.peopleCount} orang</span>
                </div>
                <div>
                  <span className="text-label-sm text-light-outline block">Status Reservasi</span>
                  <span
                    className={`inline-block mt-0.5 px-2.5 py-0.5 rounded text-label-sm font-bold ${badgeTone(
                      inspected.reservationStatus,
                    )}`}
                  >
                    {inspected.reservationStatus}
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
                  <span className="font-semibold">{inspected.paymentStatus}</span>
                </div>
                <div>
                  <span className="text-label-sm text-light-outline block">Metode</span>
                  <span>{inspected.paymentMethod ?? 'Belum dipilih'}</span>
                </div>
                <div>
                  <span className="text-label-sm text-light-outline block">Total Nominal</span>
                  <span className="text-title-md font-extrabold text-light-primary tabular-nums">
                    {formatRupiah(inspected.totalPrice)}
                  </span>
                </div>
                <div>
                  <span className="text-label-sm text-light-outline block">Waktu Bayar</span>
                  <span>{formatDateTimeId(inspected.paidAt)}</span>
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
              Membatalkan reservasi <strong>{cancelTarget.bookingCode}</strong> milik{' '}
              <strong>{cancelTarget.touristName}</strong> akan secara otomatis mengembalikan{' '}
              <strong>{cancelTarget.peopleCount} kursi</strong> ke sisa kuota paket wisata.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="px-4 py-2 rounded-md border border-light-outline-variant text-label-lg font-semibold"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={() => {
                  cancelReservation(cancelTarget.id);
                  setCancelTarget(null);
                }}
                className="px-4 py-2 rounded-md bg-error text-on-error text-label-lg font-semibold"
              >
                Batalkan &amp; Pulihkan Kuota
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
