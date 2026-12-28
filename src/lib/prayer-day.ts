import type { PrayersData } from '@/types/prayer-times';

export type PrayerKey = keyof PrayersData;

export const PRAYERS: { key: PrayerKey; label: string }[] = [
  { key: 'fajr', label: 'Fajr' },
  { key: 'sunrise', label: 'Sunrise' },
  { key: 'zuhr', label: 'Zuhr' },
  { key: 'asr', label: 'Asr' },
  { key: 'maghrib', label: 'Maghrib' },
  { key: 'isha', label: 'Isha' },
];

/** Local YYYY-MM-DD for a date. */
export function isoDay(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** A YYYY-MM-DD string as a local date at midnight. */
export function fromIso(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(iso: string, days: number): string {
  const d = fromIso(iso);
  d.setDate(d.getDate() + days);
  return isoDay(d);
}

/** Every day from `from` to `to`, both included. */
export function daysBetween(from: string, to: string): string[] {
  const out: string[] = [];
  for (let d = from; d <= to && out.length < 400; d = addDays(d, 1)) out.push(d);
  return out;
}

export function isFriday(iso: string): boolean {
  return fromIso(iso).getDay() === 5;
}

/** "Wednesday 7 October 2026" */
export function longDate(iso: string): string {
  return fromIso(iso).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

/** "12 Oct 2026" */
export function shortDate(iso: string): string {
  return fromIso(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** Hijri date worked out by the browser (Umm al-Qura), e.g. "26 Rabiʻ II 1448". */
export function computedHijri(iso: string): string {
  try {
    const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' })
      .formatToParts(fromIso(iso));
    const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
    return `${get('day')} ${get('month')} ${get('year')}`.trim();
  } catch {
    return '';
  }
}

/** The saved Hijri date of a day: the API keeps the full date in hijriDay (hijriDate is only the day number). */
export function savedHijri(day: { hijriDay?: string | null; hijriDate?: string | null } | null | undefined): string | null {
  return day?.hijriDay || day?.hijriDate || null;
}

/**
 * Reads a typed time and returns it as HH:MM, or null when it is not a time.
 * Takes 13:15, 1:15 pm, 1315, 13.15 and 9:05.
 */
export function parseTime(raw: string): string | null {
  const s = raw.trim().toLowerCase().replace(/\s+/g, '');
  const m = s.match(/^(\d{1,2})(?:[:.]?(\d{2}))?(am|pm)?$/);
  if (!m) return null;
  let h = Number(m[1]);
  const min = m[2] ? Number(m[2]) : 0;
  if (m[3]) {
    if (h < 1 || h > 12) return null;
    if (m[3] === 'pm' && h !== 12) h += 12;
    if (m[3] === 'am' && h === 12) h = 0;
  }
  if (h > 23 || min > 59) return null;
  return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
}

function minutes(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

export function isBefore(a: string, b: string): boolean {
  return minutes(a) < minutes(b);
}

/** Current = the last prayer whose Begins time has passed; next = the one after. Sunrise is never either. */
export function currentAndNext(prayers: PrayersData | null | undefined, now: Date): { current: PrayerKey | null; next: PrayerKey | null } {
  if (!prayers) return { current: null, next: null };
  const order = PRAYERS.map((p) => p.key).filter((k) => k !== 'sunrise');
  const nowMin = now.getHours() * 60 + now.getMinutes();
  let current: PrayerKey | null = null;
  let next: PrayerKey | null = null;
  for (const key of order) {
    const t = prayers[key]?.athan;
    if (!t) continue;
    if (minutes(t) <= nowMin) current = key;
    else if (!next) next = key;
  }
  return { current, next };
}
