export type DailyPoint = {
  date: string; // YYYY-MM-DD
  label: string; // e.g. 27 Nov
  shortLabel: string; // e.g. 27/11
  views: number;
  enquiries: number;
};

export type ListingPerformanceRow = {
  id: string;
  slug: string;
  title: string;
  status: string;
  image_id: string | null;
  views: number;
  enquiries: number;
};

/** Parse YYYY-MM-DD as UTC noon to avoid host TZ date shifts when constructing calendar dates. */
function parseIsoDay(iso: string): number {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return Date.UTC(y || 1970, (m || 1) - 1, d || 1, 12, 0, 0);
}

export function formatIsoDay(ms: number): string {
  const dt = new Date(ms);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Builds a continuous 30-day date series ending on `dbTodayIso` (YYYY-MM-DD from Postgres `current_date`).
 * Dates without recorded rows receive confirmed 0 values.
 */
export function buildDailySeries30(
  dbTodayIso: string,
  viewRows: readonly { day: string; views: number }[],
  enquiryRows: readonly { day: string; enquiries: number }[]
): DailyPoint[] {
  const viewMap = new Map<string, number>();
  for (const r of viewRows) {
    if (r?.day) viewMap.set(r.day.slice(0, 10), Number(r.views) || 0);
  }
  const enquiryMap = new Map<string, number>();
  for (const r of enquiryRows) {
    if (r?.day) enquiryMap.set(r.day.slice(0, 10), Number(r.enquiries) || 0);
  }

  const todayMs = parseIsoDay(dbTodayIso);
  const dayMs = 24 * 60 * 60 * 1000;
  const fmtLong = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const fmtShort = new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: '2-digit', timeZone: 'UTC' });

  const series: DailyPoint[] = [];
  for (let offset = 29; offset >= 0; offset--) {
    const ms = todayMs - offset * dayMs;
    const iso = formatIsoDay(ms);
    const dt = new Date(ms);
    series.push({
      date: iso,
      label: fmtLong.format(dt),
      shortLabel: fmtShort.format(dt),
      views: viewMap.get(iso) ?? 0,
      enquiries: enquiryMap.get(iso) ?? 0,
    });
  }
  return series;
}

export function formatDisplayDate(iso: string): string {
  const ms = parseIsoDay(iso);
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(ms));
}
