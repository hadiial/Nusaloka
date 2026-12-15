import React, { useMemo, useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { ReservationStatusBadge } from '../../components/ReservationStatusBadge';
import { useApp } from '../../context/AppContext';
import { formatDateId, formatRupiah, isPackageExpired } from '../../utils/formatters';

const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
] as const;

/**
 * Ekstrak tahun & indeks bulan (0..11) dari string tanggal secara aman dari pergeseran timezone.
 * - Tanggal `YYYY-MM-DD` atau datetime tanpa offset dibaca langsung komponen kalendernya.
 * - ISO timestamp dengan offset/Z (`...T...Z` / `±HH:MM`) dikonversi ke waktu lokal browser.
 */
function parseYearMonth(raw?: string): { year: number; month: number } | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const hasExplicitTimezone = /T.*(?:Z|[+-]\d{2}:?\d{2})$/i.test(trimmed);
  if (hasExplicitTimezone) {
    const dt = new Date(trimmed);
    if (!Number.isNaN(dt.getTime())) {
      return { year: dt.getFullYear(), month: dt.getMonth() };
    }
  }

  const match = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    if (month >= 0 && month <= 11) {
      return { year, month };
    }
  }

  const fallback = new Date(trimmed);
  if (!Number.isNaN(fallback.getTime())) {
    return { year: fallback.getFullYear(), month: fallback.getMonth() };
  }

  return null;
}

export const AdminDashboardPage: React.FC = () => {
  const { destinations, packages, reservations, getPackage, navigate } = useApp();
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState<number | null>(null);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);

  const pendingCount = reservations.filter((r) => r.status_reservasi === 'pending').length;
  const confirmedRevenue = reservations
    .filter((r) => r.status_reservasi === 'confirmed')
    .reduce((sum, r) => sum + r.total, 0);

  const { availableYears, activeYear, monthlySeries, totalReservationsInYear, yTicks, yMax } =
    useMemo(() => {
      const currentYear = new Date().getFullYear();
      const parsedEntries = reservations
        .map((r) => ({
          reservation: r,
          ym: parseYearMonth(r.created_at) ?? parseYearMonth(r.tanggal_kunjungan),
        }))
        .filter((item): item is { reservation: (typeof reservations)[number]; ym: { year: number; month: number } } =>
          item.ym !== null,
        );

      const yearSet = new Set<number>([currentYear]);
      parsedEntries.forEach(({ ym }) => yearSet.add(ym.year));
      const years = Array.from(yearSet).sort((a, b) => b - a);

      const defaultYear = parsedEntries.some(({ ym }) => ym.year === currentYear)
        ? currentYear
        : years[0];
      const targetYear =
        selectedYear !== null && yearSet.has(selectedYear) ? selectedYear : defaultYear;

      const counts = Array<number>(12).fill(0);
      parsedEntries.forEach(({ ym }) => {
        if (ym.year === targetYear) {
          counts[ym.month] += 1;
        }
      });

      const series = MONTH_LABELS.map((month, idx) => ({
        month,
        count: counts[idx],
      }));

      const totalInYear = counts.reduce((sum, n) => sum + n, 0);
      const rawMax = Math.max(...counts, 0);
      const step = rawMax <= 4 ? 1 : Math.ceil(rawMax / 4);
      const scaleMax = step * 4;
      const ticks = [0, step, step * 2, step * 3, scaleMax];

      return {
        availableYears: years,
        activeYear: targetYear,
        monthlySeries: series,
        totalReservationsInYear: totalInYear,
        yTicks: ticks,
        yMax: scaleMax,
      };
    }, [reservations, selectedYear]);

  const topPackages = useMemo(() => {
    return packages
      .map((pkg) => {
        const booked = reservations
          .filter((r) => r.paket_wisata_id === pkg.id && r.status_reservasi !== 'cancelled')
          .reduce((s, r) => s + r.kuantitas, 0);
        return { pkg, booked };
      })
      .sort((a, b) => b.booked - a.booked)
      .slice(0, 5);
  }, [packages, reservations]);

  const maxBooked = Math.max(...topPackages.map((p) => p.booked), 1);

  const activePackagesCount = useMemo(
    () => packages.filter((p) => !isPackageExpired(p.tanggal_selesai)).length,
    [packages],
  );
  const expiredPackagesCount = packages.length - activePackagesCount;

  const lowQuotaPackages = useMemo(() => {
    const activeOnly = packages.filter((p) => !isPackageExpired(p.tanggal_selesai));
    const source = activeOnly.length > 0 ? activeOnly : packages;
    return [...source]
      .sort(
        (a, b) =>
          a.sisa_kuota / Math.max(1, a.kuota_total) -
          b.sisa_kuota / Math.max(1, b.kuota_total),
      )
      .slice(0, 4);
  }, [packages]);

  const recentReservations = reservations.slice(0, 5);

  return (
    <AdminLayout
      title="Dashboard Pengelola"
      subtitle="Ringkasan operasional destinasi, kuota paket wisata, dan transaksi reservasi"
    >
      <div className="space-y-6">
        {/* 5 KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-4 space-y-2">
            <div className="flex items-center justify-between text-light-outline">
              <span className="text-label-md font-semibold">Total Destinasi</span>
              <span className="material-symbols-outlined text-[20px] text-light-primary">
                landscape
              </span>
            </div>
            <div className="text-headline-md font-extrabold text-light-on-surface tabular-nums">
              {destinations.length}
            </div>
            <p className="text-label-sm text-light-outline">Aktif di katalog publik</p>
          </div>

          <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-4 space-y-2">
            <div className="flex items-center justify-between text-light-outline">
              <span className="text-label-md font-semibold">Paket Wisata</span>
              <span className="material-symbols-outlined text-[20px] text-light-tertiary">
                luggage
              </span>
            </div>
            <div className="text-headline-md font-extrabold text-light-on-surface tabular-nums">
              {packages.length}
            </div>
            <p className="text-label-sm text-light-outline">
              {expiredPackagesCount > 0
                ? `${activePackagesCount} aktif • ${expiredPackagesCount} berakhir`
                : `${packages.filter((p) => p.sisa_kuota > 0).length} tersedia kursi`}
            </p>
          </div>

          <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-4 space-y-2">
            <div className="flex items-center justify-between text-light-outline">
              <span className="text-label-md font-semibold">Total Reservasi</span>
              <span className="material-symbols-outlined text-[20px] text-light-primary">
                receipt_long
              </span>
            </div>
            <div className="text-headline-md font-extrabold text-light-on-surface tabular-nums">
              {reservations.length}
            </div>
            <p className="text-label-sm text-success font-semibold">Semua status tercatat</p>
          </div>

          <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-4 space-y-2">
            <div className="flex items-center justify-between text-light-outline">
              <span className="text-label-md font-semibold">Pending Bayar</span>
              <span className="material-symbols-outlined text-[20px] text-warning">
                pending_actions
              </span>
            </div>
            <div className="text-headline-md font-extrabold text-warning tabular-nums">
              {pendingCount}
            </div>
            <p className="text-label-sm text-light-outline">Menunggu konfirmasi</p>
          </div>

          <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-4 space-y-2 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between text-light-outline">
              <span className="text-label-md font-semibold">Pendapatan</span>
              <span className="material-symbols-outlined text-[20px] text-success">payments</span>
            </div>
            <div className="text-title-lg font-extrabold text-success tabular-nums">
              {formatRupiah(confirmedRevenue)}
            </div>
            <p className="text-label-sm text-light-outline">Status Confirmed</p>
          </div>
        </section>

        {/* Charts Row */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* SVG Line Chart */}
          <div className="lg:col-span-7 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-title-md font-bold text-light-on-surface">
                  Tren Reservasi per Bulan
                </h2>
                <p className="text-label-md text-light-outline">
                  Jumlah transaksi pemesanan paket wisata ({activeYear}) · semua status tercatat
                </p>
              </div>
              <div className="flex items-center gap-2">
                {hoveredMonthIdx !== null ? (
                  <span className="px-2.5 py-1 rounded bg-light-primary-container text-light-on-primary-container text-label-md font-bold tabular-nums">
                    {monthlySeries[hoveredMonthIdx].month} {activeYear}:{' '}
                    {monthlySeries[hoveredMonthIdx].count} reservasi
                  </span>
                ) : totalReservationsInYear === 0 ? (
                  <span className="px-2.5 py-1 rounded bg-light-surface-container-low text-light-outline text-label-sm font-medium">
                    Belum ada transaksi pada {activeYear}
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded bg-light-surface-container-low text-light-on-surface-variant text-label-sm font-semibold tabular-nums">
                    Total {activeYear}: {totalReservationsInYear} reservasi
                  </span>
                )}
                {availableYears.length > 1 && (
                  <select
                    aria-label="Pilih tahun tren reservasi"
                    value={activeYear}
                    onChange={(e) => {
                      setSelectedYear(Number(e.target.value));
                      setHoveredMonthIdx(null);
                    }}
                    className="px-2.5 py-1 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-label-md font-semibold text-light-on-surface"
                  >
                    {availableYears.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            <div className="w-full overflow-x-auto">
              <svg
                viewBox="0 0 600 220"
                className="w-full h-56 min-w-[460px]"
                role="img"
                aria-label={`Grafik tren reservasi per bulan tahun ${activeYear}`}
              >
                {yTicks.map((tickVal) => {
                  const y = 176 - (tickVal / yMax) * 144;
                  return (
                    <g key={tickVal}>
                      <line
                        x1="44"
                        y1={y}
                        x2="578"
                        y2={y}
                        stroke={tickVal === 0 ? '#CBD5E1' : '#E2E8F0'}
                        strokeDasharray={tickVal === 0 ? undefined : '4 4'}
                      />
                      <text
                        x="36"
                        y={y + 4}
                        textAnchor="end"
                        className="fill-slate-400 text-[11px] tabular-nums"
                      >
                        {tickVal}
                      </text>
                    </g>
                  );
                })}

                {totalReservationsInYear > 0 && (
                  <polygon
                    fill="#0F766E"
                    fillOpacity="0.08"
                    points={[
                      `60,176`,
                      ...monthlySeries.map((pt, i) => {
                        const x = 60 + i * 46;
                        const y = 176 - (pt.count / yMax) * 144;
                        return `${x},${y}`;
                      }),
                      `${60 + (monthlySeries.length - 1) * 46},176`,
                    ].join(' ')}
                  />
                )}

                <polyline
                  fill="none"
                  stroke="#0F766E"
                  strokeWidth="2.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={monthlySeries
                    .map((pt, i) => {
                      const x = 60 + i * 46;
                      const y = 176 - (pt.count / yMax) * 144;
                      return `${x},${y}`;
                    })
                    .join(' ')}
                />

                {monthlySeries.map((pt, i) => {
                  const x = 60 + i * 46;
                  const y = 176 - (pt.count / yMax) * 144;
                  const active = hoveredMonthIdx === i;
                  return (
                    <g
                      key={pt.month}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredMonthIdx(i)}
                      onMouseLeave={() => setHoveredMonthIdx(null)}
                    >
                      <circle cx={x} cy={y} r={16} fill="transparent" />
                      <circle
                        cx={x}
                        cy={y}
                        r={active ? 6.5 : pt.count > 0 ? 4.5 : 3.5}
                        fill={active ? '#F59E0B' : pt.count > 0 ? '#0F766E' : '#94A3B8'}
                        stroke="#FFFFFF"
                        strokeWidth="2"
                      />
                      <text
                        x={x}
                        y="200"
                        textAnchor="middle"
                        className={`text-[11px] font-semibold ${
                          active ? 'fill-teal-700' : 'fill-slate-600'
                        }`}
                      >
                        {pt.month}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Horizontal Bar Chart: Paket Terlaris */}
          <div className="lg:col-span-5 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-5 space-y-4">
            <div>
              <h2 className="text-title-md font-bold text-light-on-surface">Paket Terlaris</h2>
              <p className="text-label-md text-light-outline">
                Berdasarkan jumlah peserta reservasi aktif
              </p>
            </div>
            <div className="space-y-4">
              {topPackages.map(({ pkg, booked }) => {
                const widthPct = Math.round((booked / maxBooked) * 100);
                return (
                  <div key={pkg.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-label-md">
                      <span className="font-semibold text-light-on-surface truncate">
                        {pkg.nama_paket}
                      </span>
                      <span className="font-bold text-light-primary tabular-nums shrink-0">
                        {booked} peserta
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-light-surface-container overflow-hidden">
                      <div
                        className="h-full rounded-full bg-light-primary transition-all"
                        style={{ width: `${Math.max(8, widthPct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bottom Tables Row */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Reservasi Terbaru */}
          <div className="lg:col-span-8 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant overflow-hidden">
            <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between">
              <h2 className="text-title-md font-bold text-light-on-surface">Reservasi Terbaru</h2>
              <button
                type="button"
                onClick={() => navigate({ name: 'admin-reservations' })}
                className="text-label-md text-light-primary font-semibold hover:underline"
              >
                Kelola Semua →
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant text-label-md text-light-on-surface-variant">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Kode</th>
                    <th className="py-3 px-4 font-semibold">Wisatawan</th>
                    <th className="py-3 px-4 font-semibold">Paket</th>
                    <th className="py-3 px-4 font-semibold">Total</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant text-body-md">
                  {recentReservations.map((res) => {
                    const pkg = getPackage(res.paket_wisata_id);
                    return (
                      <tr key={res.id} className="hover:bg-light-surface-container-low/40">
                        <td className="py-3 px-4 font-mono text-label-md font-bold text-light-primary whitespace-nowrap">
                          #{res.id}
                        </td>
                        <td className="py-3 px-4 font-medium">
                          {res.wisatawan?.nama ?? `Wisatawan #${res.wisatawan_id}`}
                        </td>
                        <td className="py-3 px-4 text-light-on-surface-variant truncate max-w-[200px]">
                          {pkg?.nama_paket ?? '-'}
                        </td>
                        <td className="py-3 px-4 font-bold tabular-nums whitespace-nowrap">
                          {formatRupiah(res.total)}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <ReservationStatusBadge status={res.status_reservasi} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Paket Kuota Hampir Habis */}
          <div className="lg:col-span-4 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-title-md font-bold text-light-on-surface">
                Kuota Hampir Habis
              </h2>
              <button
                type="button"
                onClick={() => navigate({ name: 'admin-packages' })}
                className="text-label-md text-light-primary font-semibold hover:underline"
              >
                Kelola
              </button>
            </div>
            <div className="space-y-4">
              {lowQuotaPackages.map((pkg) => {
                const usedPct = Math.round(
                  ((pkg.kuota_total - pkg.sisa_kuota) / Math.max(1, pkg.kuota_total)) * 100,
                );
                const expired = isPackageExpired(pkg.tanggal_selesai);
                const critical = pkg.sisa_kuota <= 3;
                return (
                  <div
                    key={pkg.id}
                    className="p-3.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant/60 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-label-lg font-bold text-light-on-surface line-clamp-1">
                          {pkg.nama_paket}
                        </div>
                        <div className="text-label-sm text-light-outline">
                          {expired
                            ? `Berakhir ${formatDateId(pkg.tanggal_selesai)}`
                            : `Berangkat ${formatDateId(pkg.tanggal_mulai)}`}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-label-sm font-bold tabular-nums shrink-0 ${
                          pkg.sisa_kuota === 0
                            ? 'bg-error-container text-on-error-container'
                            : critical
                              ? 'bg-warning-container text-on-warning-container'
                              : 'bg-light-primary-container text-light-on-primary-container'
                        }`}
                      >
                        Sisa {pkg.sisa_kuota}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          pkg.sisa_kuota === 0
                            ? 'bg-error'
                            : critical
                              ? 'bg-light-secondary'
                              : 'bg-light-primary'
                        }`}
                        style={{ width: `${usedPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </AdminLayout>
  );
};
