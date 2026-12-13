import type { PrayerTimeResponse } from '@/types/prayer-times';

export const PRAYER_ROWS = [
  { key: 'fajr', label: 'Fajr', arabic: 'الفجر' },
  { key: 'sunrise', label: 'Sunrise', arabic: 'الشروق' },
  { key: 'zuhr', label: 'Zuhr', arabic: 'الظهر' },
  { key: 'asr', label: 'Asr', arabic: 'العصر' },
  { key: 'maghrib', label: 'Maghrib', arabic: 'المغرب' },
  { key: 'isha', label: 'Isha', arabic: 'العشاء' },
] as const;

export type PreviewPrayerKey = (typeof PRAYER_ROWS)[number]['key'];

export interface PreviewRow {
  key: PreviewPrayerKey;
  label: string;
  arabic: string;
  /** Start time, HH:MM. */
  begins: string;
  /** Jama'ah time, HH:MM; empty for Sunrise or when there is none. */
  jamaah: string;
  /** The next Jama'ah. */
  next: boolean;
  /** Already prayed today. */
  passed: boolean;
}

export interface PreviewNext {
  key: PreviewPrayerKey;
  label: string;
  arabic: string;
  begins: string;
  jamaah: string;
  inMinutes: number;
}

/**
 * Typical times for a masjid that hasn't added today's yet, so the previews
 * still look like the real website and screen (the Figma example day).
 */
export const SAMPLE_TIMES: Record<PreviewPrayerKey, { athan: string; jamah: string }> = {
  fajr: { athan: '05:32', jamah: '06:15' },
  sunrise: { athan: '07:12', jamah: '' },
  zuhr: { athan: '12:58', jamah: '13:30' },
  asr: { athan: '15:52', jamah: '16:30' },
  maghrib: { athan: '18:31', jamah: '18:36' },
  isha: { athan: '19:58', jamah: '20:15' },
};

function minutesOf(hhmm: string | undefined | null): number | null {
  if (!hhmm) return null;
  const m = /^(\d{1,2}):(\d{2})/.exec(hhmm);
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

function hhmm(v: string | undefined | null): string {
  const m = v ? /^(\d{1,2}):(\d{2})/.exec(v) : null;
  return m ? `${m[1].padStart(2, '0')}:${m[2]}` : '';
}

/**
 * Today's rows as the website and TV show them: passed prayers, the next
 * Jama'ah, and the minutes until it. Without saved times, the sample day is
 * used; after Isha the next Jama'ah is tomorrow's Fajr.
 */
export function previewRows(day: PrayerTimeResponse | null, now: Date): { rows: PreviewRow[]; next: PreviewNext } {
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const times = (k: PreviewPrayerKey) => {
    const saved = day?.prayers[k];
    return day ? { athan: hhmm(saved?.athan), jamah: k === 'sunrise' ? '' : hhmm(saved?.jamah) } : SAMPLE_TIMES[k];
  };
  const at = (k: PreviewPrayerKey) => minutesOf(times(k).jamah) ?? minutesOf(times(k).athan);

  let nextKey: PreviewPrayerKey = 'fajr';
  let inMinutes = (at('fajr') ?? 0) + 24 * 60 - nowMin;
  let tomorrow = true;
  for (const r of PRAYER_ROWS) {
    if (r.key === 'sunrise') continue;
    const t = at(r.key);
    if (t !== null && t > nowMin) {
      nextKey = r.key;
      inMinutes = t - nowMin;
      tomorrow = false;
      break;
    }
  }

  const rows = PRAYER_ROWS.map((r) => {
    const t = times(r.key);
    const end = minutesOf(t.jamah) ?? minutesOf(t.athan);
    return {
      key: r.key,
      label: r.label,
      arabic: r.arabic,
      begins: t.athan,
      jamaah: t.jamah,
      next: r.key === nextKey,
      passed: r.key !== nextKey && (tomorrow || (end !== null && end <= nowMin)),
    };
  });
  const n = PRAYER_ROWS.find((r) => r.key === nextKey)!;
  const nt = times(nextKey);
  return { rows, next: { key: n.key, label: n.label, arabic: n.arabic, begins: nt.athan, jamaah: nt.jamah || nt.athan, inMinutes } };
}

/** "51 min", "2 h 5 min" */
export function countdownText(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/** Mirror MG Screens' nightly window, including late summer starts after midnight. */
export function nightFajr(rows: PreviewRow[], clock: string): string | null {
  const fajr = rows.find(r => r.key === 'fajr');
  const isha = rows.find(r => r.key === 'isha');
  const dawn = minutesOf(fajr?.begins);
  const evening = minutesOf(isha?.jamaah || isha?.begins);
  const now = minutesOf(clock);
  if (!fajr || dawn === null || evening === null || now === null) return null;
  const elapsed = (now - evening + 1440) % 1440;
  const wake = (dawn - evening + 1440) % 1440 - 60;
  return elapsed >= 150 && elapsed < wake ? (fajr.jamaah || fajr.begins) : null;
}
