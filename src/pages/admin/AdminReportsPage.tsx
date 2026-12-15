import React, { useMemo, useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { BrandMark } from '../../components/BrandMark';
import { useApp } from '../../context/AppContext';
import { ReservationStatus } from '../../types';
import { formatDateId, formatRupiah } from '../../utils/formatters';

export const AdminReportsPage: React.FC = () => {
  const { reservations, packages, getPackage, currentUser, showToast } = useApp();

  const [fromDate, setFromDate] = useState('2026-01-01');
  const [toDate, setToDate] = useState('2026-12-31');
  const [packageFilter, setPackageFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Semua' | ReservationStatus>('Semua');
  const [page, setPage] = useState(1);

  const pageSize = 10;

  const filtered = useMemo(() => {
    return reservations.filter((r) => {
      if (fromDate && r.tanggal_kunjungan < fromDate) return false;
      if (toDate && r.tanggal_kunjungan > toDate) return false;
      if (packageFilter && r.paket_wisata_id !== packageFilter) return false;
      if (statusFilter !== 'Semua' && r.status_reservasi !== statusFilter) return false;
      return true;
    });
  }, [reservations, fromDate, toDate, packageFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const confirmedList = filtered.filter((r) => r.status_reservasi === 'confirmed');
  const pendingCount = filtered.filter((r) => r.status_reservasi === 'pending').length;
  const cancelledCount = filtered.filter((r) => r.status_reservasi === 'cancelled').length;

  const totalRevenue = confirmedList.reduce((sum, r) => sum + r.total, 0);
  const totalParticipants = filtered
    .filter((r) => r.status_reservasi !== 'cancelled')
    .reduce((sum, r) => sum + r.kuantitas, 0);
  const avgParticipants =
    filtered.length > 0 ? Math.round((totalParticipants / filtered.length) * 10) / 10 : 0;

  const handlePrint = () => {
    window.print();
  };

  const handleExportPdf = () => {
    showToast('Menyiapkan pratinjau cetak / simpan sebagai PDF...', 'info');
    setTimeout(() => {
      window.print();
    }, 200);
  };

  const badgeTone = (status: ReservationStatus) =>
    status === 'confirmed'
      ? 'bg-success-container text-on-success-container'
      : status === 'pending'
        ? 'bg-warning-container text-on-warning-container'
        : 'bg-error-container text-on-error-container';

  const todayFormatted = formatDateId(new Date().toISOString().slice(0, 10));

  return (
    <AdminLayout
      title="Laporan"
      subtitle="Rekapitulasi reservasi, peserta, dan pendapatan periode berjalan"
    >
      <div className="space-y-6">
        {/* Filter Laporan Card */}
        <section className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-5 sm:p-6 space-y-5 print:hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-title-md font-bold text-light-on-surface">Filter Laporan</h2>
              <p className="text-body-md text-light-on-surface-variant">
                Pilih rentang tanggal, paket wisata, dan status reservasi
              </p>
            </div>
            <div className="flex items-center gap-2.5 self-start sm:self-auto">
              <button
                type="button"
                onClick={handlePrint}
                className="px-4 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-label-lg font-semibold text-light-on-surface inline-flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px]">print</span>
                <span>Cetak</span>
              </button>
              <button
                type="button"
                onClick={handleExportPdf}
                className="px-4 py-2 rounded-md bg-light-primary hover:bg-light-on-primary-container text-light-on-primary text-label-lg font-semibold inline-flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px]">download</span>
                <span>Export PDF</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-label-sm text-light-outline mb-1.5">Dari Tanggal</label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3.5 py-2 rounded-md border border-light-outline-variant text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>
            <div>
              <label className="block text-label-sm text-light-outline mb-1.5">
                Sampai Tanggal
              </label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => {
                  setToDate(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3.5 py-2 rounded-md border border-light-outline-variant text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>
            <div>
              <label className="block text-label-sm text-light-outline mb-1.5">Paket Wisata</label>
              <select
                value={packageFilter}
                onChange={(e) => {
                  setPackageFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3.5 py-2 rounded-md border border-light-outline-variant text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary"
              >
                <option value="">Semua Paket Wisata</option>
                {packages.map((pkg) => (
                  <option key={pkg.id} value={pkg.id}>
                    {pkg.nama_paket}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-label-sm text-light-outline mb-1.5">
                Status Reservasi
              </label>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as 'Semua' | ReservationStatus);
                  setPage(1);
                }}
                className="w-full px-3.5 py-2 rounded-md border border-light-outline-variant text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary"
              >
                <option value="Semua">Semua Status</option>
                <option value="confirmed">Confirmed</option>
                <option value="pending">Pending</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </section>

        {/* 3 KPI Summary Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5 print:hidden">
          <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-5 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-label-md text-light-on-surface-variant">Total Reservasi</span>
              <div className="text-headline-md font-extrabold text-light-on-surface tabular-nums">
                {filtered.length}
              </div>
              <p className="text-label-sm text-light-outline tabular-nums">
                {confirmedList.length} Confirmed · {pendingCount} Pending · {cancelledCount}{' '}
                Cancelled
              </p>
            </div>
            <div className="w-11 h-11 rounded-lg bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]">receipt_long</span>
            </div>
          </div>

          <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-5 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-label-md text-light-on-surface-variant">Total Pendapatan</span>
              <div className="text-headline-md font-extrabold text-light-primary tabular-nums">
                {formatRupiah(totalRevenue)}
              </div>
              <p className="text-label-sm text-light-outline">Dari transaksi terkonfirmasi</p>
            </div>
            <div className="w-11 h-11 rounded-lg bg-success-container text-success flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]">payments</span>
            </div>
          </div>

          <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-5 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-label-md text-light-on-surface-variant">Total Peserta</span>
              <div className="text-headline-md font-extrabold text-light-on-surface tabular-nums">
                {totalParticipants} orang
              </div>
              <p className="text-label-sm text-light-outline tabular-nums">
                Rata-rata {avgParticipants} peserta / reservasi
              </p>
            </div>
            <div className="w-11 h-11 rounded-lg bg-warning-container text-warning flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]">groups</span>
            </div>
          </div>
        </section>

        {/* Tabel Data Laporan */}
        <section className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant overflow-hidden print:hidden">
          <div className="px-6 py-4 border-b border-light-outline-variant">
            <h2 className="text-title-md font-bold text-light-on-surface">Tabel Data Laporan</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low/70 border-b border-light-outline-variant text-label-md text-light-on-surface-variant">
                <tr>
                  <th className="py-3 px-6 font-semibold">Kode</th>
                  <th className="py-3 px-4 font-semibold">Tanggal</th>
                  <th className="py-3 px-4 font-semibold">Wisatawan</th>
                  <th className="py-3 px-4 font-semibold">Paket Wisata</th>
                  <th className="py-3 px-4 font-semibold">Peserta</th>
                  <th className="py-3 px-4 font-semibold">Total</th>
                  <th className="py-3 px-6 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/70 text-body-md">
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-light-outline">
                      Tidak ada data reservasi pada periode dan filter yang dipilih.
                    </td>
                  </tr>
                ) : (
                  paginated.map((res) => {
                    const pkg = getPackage(res.paket_wisata_id);
                    return (
                      <tr key={res.id} className="hover:bg-light-surface-container-low/30">
                        <td className="py-3.5 px-6 font-mono text-label-md font-bold text-light-on-surface whitespace-nowrap">
                          #{res.id}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap tabular-nums text-light-on-surface-variant">
                          {formatDateId(res.tanggal_kunjungan)}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-light-on-surface">
                          {res.wisatawan?.nama ?? `Wisatawan #${res.wisatawan_id}`}
                        </td>
                        <td className="py-3.5 px-4 text-light-on-surface-variant">
                          {pkg?.nama_paket ?? '-'}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap tabular-nums">
                          {res.kuantitas} orang
                        </td>
                        <td className="py-3.5 px-4 font-bold text-light-primary whitespace-nowrap tabular-nums">
                          {formatRupiah(res.total)}
                        </td>
                        <td className="py-3.5 px-6 text-right whitespace-nowrap">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-label-sm font-bold capitalize ${badgeTone(
                              res.status_reservasi,
                            )}`}
                          >
                            {res.status_reservasi}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="px-6 py-3 border-t border-light-outline-variant bg-light-surface-container-low/50 flex items-center justify-between gap-4 text-label-md text-light-on-surface-variant">
            <span className="tabular-nums">
              Halaman <strong className="text-light-on-surface">{currentPage}</strong> dari{' '}
              <strong className="text-light-on-surface">{totalPages}</strong> ({filtered.length}{' '}
              data)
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
        </section>

        {/* Pratinjau Dokumen Cetak / PDF */}
        <section className="bg-light-surface-container-low/60 rounded-lg border border-light-outline-variant p-5 sm:p-6 space-y-4 print:bg-white print:border-0 print:p-0">
          <div className="flex items-center justify-between text-label-md text-light-outline print:hidden">
            <span className="font-semibold text-light-on-surface-variant">
              Pratinjau Dokumen Cetak / PDF
            </span>
            <span>Format A4 Portrait</span>
          </div>

          <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 sm:p-10 shadow-xs space-y-8 print:border-0 print:shadow-none">
            {/* Document Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b-2 border-light-primary">
              <div className="flex items-center gap-3.5">
                <BrandMark size="lg" />
                <div>
                  <h3 className="text-headline-sm font-extrabold text-light-on-surface">
                    Laporan Nusaloka
                  </h3>
                  <p className="text-body-md text-light-on-surface-variant">
                    Portal Katalog Destinasi & Reservasi Paket Wisata Nusantara
                  </p>
                </div>
              </div>

              <div className="sm:text-right space-y-0.5">
                <div className="text-label-sm text-light-outline">Periode Laporan</div>
                <div className="text-label-md font-bold text-light-on-surface tabular-nums">
                  {formatDateId(fromDate)} – {formatDateId(toDate)}
                </div>
                <div className="text-label-sm text-light-outline">Dicetak: {todayFormatted}</div>
              </div>
            </div>

            {/* Summary Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 p-5 rounded-lg bg-light-surface-container-low border border-light-outline-variant">
              <div>
                <span className="block text-label-sm text-light-outline">Total Reservasi</span>
                <span className="text-title-lg font-extrabold text-light-on-surface tabular-nums mt-0.5 block">
                  {filtered.length} Reservasi
                </span>
              </div>
              <div>
                <span className="block text-label-sm text-light-outline">Total Peserta</span>
                <span className="text-title-lg font-extrabold text-light-on-surface tabular-nums mt-0.5 block">
                  {totalParticipants} Orang
                </span>
              </div>
              <div>
                <span className="block text-label-sm text-light-outline">
                  Total Pendapatan Terkonfirmasi
                </span>
                <span className="text-title-lg font-extrabold text-light-primary tabular-nums mt-0.5 block">
                  {formatRupiah(totalRevenue)}
                </span>
              </div>
            </div>

            {/* Signature */}
            <div className="flex justify-end pt-4">
              <div className="w-64 text-center space-y-12">
                <div className="space-y-1">
                  <p className="text-body-md text-light-on-surface-variant">
                    Jakarta, {todayFormatted}
                  </p>
                  <p className="text-label-md font-bold text-light-on-surface">
                    Mengetahui, Pengelola Nusaloka
                  </p>
                </div>
                <div className="pt-2 border-t border-light-outline-variant">
                  <p className="text-label-lg font-bold text-light-on-surface">
                    {currentUser?.nama ?? 'Admin Nusaloka'}
                  </p>
                  <p className="text-label-sm text-light-outline">Administrator Utama</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </AdminLayout>
  );
};