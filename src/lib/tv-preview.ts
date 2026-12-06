import type { PrayerTimeResponse } from '@/types/prayer-times';

export const PRAYER_ROWS = [
  { key: 'fajr', label: 'Fajr' },
  { key: 'sunrise', label: 'Sunrise' },
  { key: 'zuhr', label: 'Zuhr' },
  { key: 'asr', label: 'Asr' },
  { key: 'maghrib', label: 'Maghrib' },
  { key: 'isha', label: 'Isha' },
] as const;

export interface PreviewRow {
  label: string;
  begins: string;
  jamaah: string;
  next: boolean;
}

function minutesOf(hhmm: string | undefined): number | null {
  if (!hhmm) return null;
  const m = /^(\d{1,2}):(\d{2})/.exec(hhmm);
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

/** Today's rows as the TV shows them, with the next Jama'ah marked, and the minutes until it. */
export function previewRows(day: PrayerTimeResponse | null, now: Date): { rows: PreviewRow[]; next: { label: string; inMinutes: number } | null } {
  if (!day) return { rows: [], next: null };
  const nowMin = now.getHours() * 60 + now.getMinutes();
  let nextKey: string | null = null;
  let inMinutes = 0;
  for (const r of PRAYER_ROWS) {
    if (r.key === 'sunrise') continue;
    const t = minutesOf(day.prayers[r.key]?.jamah) ?? minutesOf(day.prayers[r.key]?.athan);
    if (t !== null && t > nowMin) {
      nextKey = r.key;
      inMinutes = t - nowMin;
      break;
    }
  }
  const rows = PRAYER_ROWS.map((r) => ({
    label: r.label,
    begins: day.prayers[r.key]?.athan ?? '—',
    jamaah: r.key === 'sunrise' ? '—' : day.prayers[r.key]?.jamah || '—',
    next: r.key === nextKey,
  }));
  const label = PRAYER_ROWS.find((r) => r.key === nextKey)?.label;
  return { rows, next: label ? { label, inMinutes } : null };
}

export function countdownText(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}
