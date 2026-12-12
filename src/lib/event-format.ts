import { hasZone, parseServerTime } from './masjid-time';
import type { Event, EventRepeat } from '@/types';
import type { StatusTone } from '@/components/ui/StatusTag';

/** The statuses an admin sees. A published event that has ended counts as completed. */
export type EventStatus = 'draft' | 'published' | 'completed' | 'cancelled';

export const WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] as const;
export type Weekday = (typeof WEEKDAYS)[number];

const DAY_NAMES: Record<Weekday, string> = {
  MON: 'Monday', TUE: 'Tuesday', WED: 'Wednesday', THU: 'Thursday', FRI: 'Friday', SAT: 'Saturday', SUN: 'Sunday',
};
export const DAY_SHORT: Record<Weekday, string> = {
  MON: 'Mon', TUE: 'Tue', WED: 'Wed', THU: 'Thu', FRI: 'Fri', SAT: 'Sat', SUN: 'Sun',
};

/** Backend dates are local ISO strings without a zone ("2026-10-14T18:30:00"). */
/** An API date-time as masjid wall-clock time; moments with a zone (updatedAt...) are converted (MG-218). */
export function parseLocal(iso: string): Date {
  if (hasZone(iso)) return parseServerTime(iso);
  const [d, t = '00:00'] = iso.split('T');
  const [y, m, day] = d.split('-').map(Number);
  const [h, min] = t.split(':').map(Number);
  return new Date(y, m - 1, day, h || 0, min || 0);
}

export function toLocalIso(day: string, time: string): string {
  return `${day}T${time.length === 5 ? `${time}:00` : time}`;
}

export function weekdayOf(d: Date): Weekday {
  return WEEKDAYS[(d.getDay() + 6) % 7];
}

const pad = (n: number) => String(n).padStart(2, '0');
export const hhmm = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const dayIso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** "7:30 pm" */
export function twelveHour(d: Date): string {
  const h = d.getHours() % 12 || 12;
  return `${h}:${pad(d.getMinutes())} ${d.getHours() < 12 ? 'am' : 'pm'}`;
}

/** "Wed 7 Oct · 20:30" */
export function dateTimeLabel(iso: string): string {
  const d = parseLocal(iso);
  return `${d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })} · ${hhmm(d)}`;
}

/** "Wednesday 14 October 2026 · 18:30 – 21:00" */
export function longDateTime(e: Pick<Event, 'date' | 'endDate'>): string {
  const d = parseLocal(e.date);
  const day = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const end = e.endDate ? ` – ${hhmm(parseLocal(e.endDate))}` : '';
  return `${day} · ${hhmm(d)}${end}`;
}

/** "Wed 14 Oct 2026 · 18:30 – 21:00" */
export function mediumDateTime(e: Pick<Event, 'date' | 'endDate'>): string {
  const d = parseLocal(e.date);
  const day = `${d.toLocaleDateString('en-GB', { weekday: 'short' })} ${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`;
  const end = e.endDate ? ` – ${hhmm(parseLocal(e.endDate))}` : '';
  return `${day} · ${hhmm(d)}${end}`;
}

/** "2 Oct" */
export function dayMonth(iso: string): string {
  return parseLocal(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export function effectiveStatus(e: Event, now = new Date()): EventStatus {
  if (e.status === 'cancelled') return 'cancelled';
  if (e.status === 'draft') return 'draft';
  if (e.status === 'completed') return 'completed';
  const end = parseLocal(e.endDate ?? e.date);
  return end < now ? 'completed' : 'published';
}

export const STATUS_TAG: Record<EventStatus, { tone: StatusTone; label: string }> = {
  published: { tone: 'live', label: 'Published' },
  draft: { tone: 'draft', label: 'Draft' },
  completed: { tone: 'finished', label: 'Completed' },
  cancelled: { tone: 'cancelled', label: 'Cancelled' },
};

function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`;
}

function joinDays(days: Weekday[]): string {
  const names = days.map((d) => DAY_NAMES[d]);
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/** "Every Friday", "Every 2 weeks on Monday and Friday", "Every month on the 2nd Friday". */
export function repeatLabel(repeat: Pick<EventRepeat, 'frequency' | 'interval' | 'days' | 'monthlyBy'>, first: Date): string {
  const n = repeat.interval || 1;
  if (repeat.frequency === 'daily') return n === 1 ? 'Every day' : `Every ${n} days`;
  if (repeat.frequency === 'weekly') {
    const days = (repeat.days?.length ? repeat.days : [weekdayOf(first)]) as Weekday[];
    const sorted = WEEKDAYS.filter((d) => days.includes(d));
    if (n === 1 && sorted.length === 7) return 'Every day';
    if (n === 1 && sorted.length === 5 && !sorted.includes('SAT') && !sorted.includes('SUN')) return 'Every weekday';
    return n === 1 ? `Every ${joinDays(sorted)}` : `Every ${n} weeks on ${joinDays(sorted)}`;
  }
  const every = n === 1 ? 'Every month' : `Every ${n} months`;
  if (repeat.monthlyBy === 'weekday') {
    const nth = Math.ceil(first.getDate() / 7);
    return `${every} on the ${nth === 5 ? 'last' : ordinal(nth)} ${DAY_NAMES[weekdayOf(first)]}`;
  }
  return `${every} on the ${ordinal(first.getDate())}`;
}

/** The grey line under the date in the events table. */
export function whenNote(e: Event, now = new Date()): string {
  const status = effectiveStatus(e, now);
  if (status === 'cancelled') return e.cancelledByName ? `Cancelled by ${e.cancelledByName}` : 'Cancelled';
  if (status === 'draft') return 'Not published yet';
  if (status === 'completed') return 'Past';
  const start = parseLocal(e.date);
  if (e.repeat) {
    const rule = `Repeats ${repeatLabel(e.repeat, start).replace(/^Every/, 'every')}`;
    if (e.repeat.until) return `${rule} · until ${parseLocal(e.repeat.until).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`;
    if (e.repeat.count) return `${rule} · ${e.repeat.count} times`;
    return rule;
  }
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const day = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const days = Math.round((day.getTime() - today.getTime()) / 86_400_000);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days <= 14) return `In ${days} days`;
  return '';
}

/** When the 12-hour reminder goes out: "Tue 13 Oct, 06:30". */
export function reminderLabel(iso: string): string {
  const d = parseLocal(iso);
  d.setHours(d.getHours() - 12);
  return `${d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}, ${hhmm(d)}`;
}

export interface RepeatRule {
  frequency: 'weekly' | 'monthly';
  days: Weekday[];
  monthlyBy: 'date' | 'weekday';
  ends: 'never' | 'on' | 'after';
  /** YYYY-MM-DD */
  until: string;
  count: number;
}

/**
 * The dates a repeat produces, starting with the first event. "Never" shows
 * three months ahead, as the series rolls on. Capped at 200, like the server.
 */
export function occurrences(first: Date, rule: RepeatRule): Date[] {
  const out: Date[] = [];
  const limit = rule.ends === 'after' ? Math.max(1, Math.min(rule.count || 1, 200)) : 200;
  const lastDay =
    rule.ends === 'on' && rule.until
      ? parseLocal(`${rule.until}T23:59`)
      : rule.ends === 'never'
        ? new Date(first.getFullYear(), first.getMonth() + 3, first.getDate(), 23, 59)
        : new Date(first.getFullYear() + 2, first.getMonth(), first.getDate(), 23, 59);
  if (rule.frequency === 'weekly') {
    const days = rule.days.length ? rule.days : [weekdayOf(first)];
    for (let d = new Date(first); d <= lastDay && out.length < limit; d.setDate(d.getDate() + 1)) {
      if (days.includes(weekdayOf(d))) out.push(new Date(d));
    }
    return out;
  }
  const nth = Math.ceil(first.getDate() / 7);
  const wd = first.getDay();
  for (let m = 0; out.length < limit; m++) {
    let d: Date;
    if (rule.monthlyBy === 'weekday') {
      const firstOfMonth = new Date(first.getFullYear(), first.getMonth() + m, 1, first.getHours(), first.getMinutes());
      const offset = (wd - firstOfMonth.getDay() + 7) % 7;
      d = new Date(firstOfMonth);
      d.setDate(1 + offset + (Math.min(nth, 5) - 1) * 7);
      if (d.getMonth() !== firstOfMonth.getMonth()) d.setDate(d.getDate() - 7); // the 5th means last
    } else {
      d = new Date(first.getFullYear(), first.getMonth() + m, first.getDate(), first.getHours(), first.getMinutes());
      if (d.getDate() !== first.getDate()) continue; // no 31st this month
    }
    if (d > lastDay) break;
    out.push(d);
  }
  return out;
}
