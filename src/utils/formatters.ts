export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateId(dateStr: string): string {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateRangeId(startStr: string, endStr: string): string {
  if (!startStr) return '-';
  if (!endStr || startStr === endStr) return formatDateId(startStr);
  const start = new Date(startStr);
  const end = new Date(endStr);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return `${formatDateId(startStr)} – ${formatDateId(endStr)}`;
  }
  const sDay = start.getDate();
  const eDay = end.getDate();
  const sMonth = start.getMonth();
  const eMonth = end.getMonth();
  const sYear = start.getFullYear();
  const eYear = end.getFullYear();

  const shortMonth = (d: Date) =>
    new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(d);

  if (sYear === eYear && sMonth === eMonth) {
    return `${sDay} – ${eDay} ${shortMonth(end)} ${eYear}`;
  }
  if (sYear === eYear) {
    return `${sDay} ${shortMonth(start)} – ${eDay} ${shortMonth(end)} ${eYear}`;
  }
  return `${formatDateId(startStr)} – ${formatDateId(endStr)}`;
}

export function formatShortDuration(durationLabel: string): string {
  return durationLabel
    .replace(/\s*Hari\s*/i, 'H')
    .replace(/\s*Malam\s*/i, 'M')
    .trim();
}

export function formatDurationFromDates(startStr: string, endStr: string): string {
  if (!startStr || !endStr) return '1 Hari';
  const start = new Date(startStr);
  const end = new Date(endStr);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return '1 Hari';
  const diffDays = Math.max(
    1,
    Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1,
  );
  if (diffDays <= 1) return '1 Hari';
  return `${diffDays} Hari ${diffDays - 1} Malam`;
}

export function formatShortDurationFromDates(startStr: string, endStr: string): string {
  return formatShortDuration(formatDurationFromDates(startStr, endStr));
}

export function formatDateLongId(dateStr: string): string {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatDateTimeId(dateStr?: string): string {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function generateBookingCode(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = String(Math.floor(100 + Math.random() * 900));
  return `NLK-${y}${m}${d}-${rand}`;
}

export function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isPackageExpired(tanggalSelesai?: string | null): boolean {
  if (!tanggalSelesai) return false;
  const datePart = tanggalSelesai.trim().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datePart)) return false;
  return datePart < getTodayDateString();
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return 'NL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
