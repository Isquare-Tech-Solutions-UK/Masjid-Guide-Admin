import { addDays, fromIso } from '@/lib/prayer-day';
import type { JumuahTimeEntry } from '@/types/prayer-times';

const monthYear = (iso: string) => fromIso(iso).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
const month = (iso: string) => fromIso(iso).toLocaleDateString('en-GB', { month: 'long' });

/** "October – December 2026 timetable" (or "… 2026 – January 2027 …" across a new year; one month alone when it's one). */
export function timetableTitle(first: string, last: string): string {
  const sameYear = first.slice(0, 4) === last.slice(0, 4);
  if (first.slice(0, 7) === last.slice(0, 7)) return `${monthYear(first)} timetable`;
  return `${sameYear ? month(first) : monthYear(first)} – ${monthYear(last)} timetable`;
}

/** "next timetable needed by 1 January": the day after the last saved day. */
export function nextTimetableBy(last: string): string {
  return fromIso(addDays(last, 1)).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
}

/** "Wednesday 7 October" */
export function dayAndDate(iso: string): string {
  return fromIso(iso).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
}

/** "13:15 and 14:00" or "13:15, 13:45 and 14:15". */
function listOf(times: string[]): string {
  if (times.length <= 1) return times[0] ?? '';
  return `${times.slice(0, -1).join(', ')} and ${times[times.length - 1]}`;
}

/** "Jumu’ah: khutbah 13:00, Jama’ah 13:15 and 14:00"; null without Jumu'ah times. */
export function jumuahLine(slots: JumuahTimeEntry[] | null | undefined): string | null {
  const list = (slots ?? []).filter((s) => s.jamah);
  if (list.length === 0) return null;
  const khutbah = list[0].khutbah ?? list[0].begins;
  return `Jumu’ah: ${khutbah ? `khutbah ${khutbah}, ` : ''}Jama’ah ${listOf(list.map((s) => s.jamah))}`;
}
