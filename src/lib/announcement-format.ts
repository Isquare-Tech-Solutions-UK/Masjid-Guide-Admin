import type { Announcement } from '@/types';
import type { StatusTone } from '@/components/ui/StatusTag';
import { dayMonth, hhmm, parseLocal } from './event-format';

export const MAX_TITLE = 60;
export const MAX_MESSAGE = 500;

export const ANNOUNCEMENT_TAG: Record<Announcement['status'], { tone: StatusTone; label: string }> = {
  sent: { tone: 'live', label: 'Sent' },
  scheduled: { tone: 'upcoming', label: 'Scheduled' },
  draft: { tone: 'draft', label: 'Draft' },
};

/** "Imran Khan" → "Imran K." */
export function shortName(full?: string | null): string | null {
  if (!full) return null;
  const parts = full.trim().split(/\s+/);
  return parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1][0]}.` : parts[0];
}

/** "Today · 15:40", "Yesterday · 09:00", "Fri 9 Oct · 18:00" */
export function whenLabel(iso: string, now = new Date()): string {
  const d = parseLocal(iso);
  const days = Math.round(
    (new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 86_400_000
  );
  const day =
    days === 0 ? 'Today' : days === -1 ? 'Yesterday' : days === 1 ? 'Tomorrow' : d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  return `${day} · ${hhmm(d)}`;
}

/** When it went or goes out, for the table: the main line and the grey line under it. */
export function sentLines(a: Announcement, now = new Date()): { main: string; note: string } {
  if (a.status === 'sent') {
    const at = a.sentAt ?? a.scheduledAt ?? a.createdAt;
    const by = shortName(a.sentByName ?? a.createdByName);
    return {
      main: at ? whenLabel(at, now) : 'Sent',
      note: [by ? `Sent by ${by}` : 'Sent', a.important ? 'Important' : null].filter(Boolean).join(' · '),
    };
  }
  if (a.status === 'scheduled' && a.scheduledAt) {
    const by = shortName(a.createdByName);
    return { main: whenLabel(a.scheduledAt, now), note: by ? `Scheduled by ${by}` : 'Scheduled' };
  }
  return { main: 'Not sent', note: a.updatedAt ? `Last edited ${dayMonth(a.updatedAt)}` : 'Draft' };
}

/** "in 2 days, on Friday at 18:00" */
export function dueIn(iso: string, now = new Date()): string {
  const d = parseLocal(iso);
  const days = Math.round(
    (new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 86_400_000
  );
  const when = days <= 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`;
  return `${when}, on ${d.toLocaleDateString('en-GB', { weekday: 'long' })} at ${hhmm(d)}`;
}

export const people = (n: number) => `${n.toLocaleString('en-GB')} ${n === 1 ? 'person' : 'people'}`;
