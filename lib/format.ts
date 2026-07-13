const dateFmt = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
});

const timeFmt = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
});

const dayKeyFmt = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function formatDate(iso: string) {
  return dateFmt.format(new Date(iso));
}

export function formatTime(iso: string) {
  return timeFmt.format(new Date(iso));
}

export function formatDateTime(iso: string) {
  return `${formatDate(iso)}, ${formatTime(iso)}`;
}

/** Stable YYYY-MM-DD key for grouping entries by day (local time). */
export function dayKey(iso: string) {
  return dayKeyFmt.format(new Date(iso));
}

export function formatDateOnly(dateStr: string) {
  // For DATE columns (no time component) — avoid timezone shifting.
  const [y, m, d] = dateStr.split("-").map(Number);
  return dateFmt.format(new Date(y, m - 1, d));
}
