import type { Campaign, Donation } from '@/types';
import type { StatusTone } from '@/components/ui/StatusTag';

export const MAX_NAME = 40;
export const CATEGORIES = ['Masjid development', 'Charity & welfare', "Education & Da'wah", 'Ramadan & Eid', 'Zakat', 'General'] as const;
export const AMOUNT_CHOICES = [10, 25, 50, 100, 250] as const;
export const DEFAULT_AMOUNTS = [25, 50, 100];

/** The admin's view of a campaign: paused counts as active, cancelled reads as "Ended". */
export type CampaignView = 'active' | 'draft' | 'completed' | 'ended';

export function viewOf(c: Pick<Campaign, 'status'>): CampaignView {
  switch (c.status) {
    case 'active':
    case 'paused':
      return 'active';
    case 'draft':
      return 'draft';
    case 'completed':
      return 'completed';
    default:
      return 'ended';
  }
}

export const CAMPAIGN_TAG: Record<CampaignView, { tone: StatusTone; label: string }> = {
  active: { tone: 'live', label: 'Active' },
  draft: { tone: 'draft', label: 'Draft' },
  completed: { tone: 'finished', label: 'Completed' },
  ended: { tone: 'finished', label: 'Ended' },
};

const gbp0 = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 });
const gbp2 = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', minimumFractionDigits: 2 });

/** £3,360 — whole pounds unless there are pence. */
export function money(n: number | null | undefined): string {
  const v = Number(n ?? 0);
  return Number.isInteger(v) ? gbp0.format(v) : gbp2.format(v);
}

/** £50.95 — always with pence, for donation rows. */
export function moneyExact(n: number | null | undefined): string {
  return gbp2.format(Number(n ?? 0));
}

export function count(n: number | null | undefined): string {
  return new Intl.NumberFormat('en-GB').format(Number(n ?? 0));
}

/** The API's figure (rounded down, at most 100) so every screen agrees (MG-218, B8); worked out the same way for an older server. */
export function percentRaised(c: Pick<Campaign, 'raisedAmount' | 'goalAmount'> & { percentRaised?: number | null }): number {
  if (c.percentRaised != null) return c.percentRaised;
  if (!c.goalAmount) return 0;
  return Math.max(0, Math.floor((Number(c.raisedAmount ?? 0) / Number(c.goalAmount)) * 100));
}

/** "+18%" against the previous period, or null when there's nothing to compare. */
export function delta(now: number | undefined, before: number | undefined): string | null {
  if (now === undefined || before === undefined || !before) return null;
  const pct = Math.round(((now - before) / before) * 100);
  return `${pct >= 0 ? '+' : ''}${pct}%`;
}

function parseDay(iso: string): Date {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function daysLeft(c: Pick<Campaign, 'endDate'>, now = new Date()): number | null {
  if (!c.endDate) return null;
  const ms = parseDay(c.endDate).getTime() - startOfDay(now).getTime();
  return Math.max(0, Math.round(ms / 86_400_000));
}

const DAY = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });
const DAY_YEAR = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const WEEKDAY_DAY = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

export function dayLabel(iso: string): string {
  return DAY_YEAR.format(parseDay(iso));
}

export function weekdayLabel(iso: string): string {
  return WEEKDAY_DAY.format(parseDay(iso));
}

/** "15 Sep – 19 Oct 2026", "1 – 26 Sep 2026", "Starts 1 Nov 2026". */
export function dateRange(c: Pick<Campaign, 'startDate' | 'endDate' | 'status'>): string {
  if (c.status === 'draft') return `Starts ${dayLabel(c.startDate)}`;
  if (!c.endDate) return `From ${dayLabel(c.startDate)}`;
  const s = parseDay(c.startDate);
  const e = parseDay(c.endDate);
  if (s.getFullYear() === e.getFullYear() && s.getMonth() === e.getMonth()) {
    return `${s.getDate()} – ${DAY_YEAR.format(e)}`;
  }
  if (s.getFullYear() === e.getFullYear()) return `${DAY.format(s)} – ${DAY_YEAR.format(e)}`;
  return `${DAY_YEAR.format(s)} – ${DAY_YEAR.format(e)}`;
}

/** The grey line under the dates. */
export function dateNote(c: Campaign, now = new Date()): string {
  switch (viewOf(c)) {
    case 'draft':
      return 'Not live yet';
    case 'completed':
      return percentRaised(c) >= 100 ? 'Goal reached' : 'Finished';
    case 'ended':
      return 'Ended early';
    default: {
      if (parseDay(c.startDate) > now) return `Starts ${DAY.format(parseDay(c.startDate))}`;
      const left = daysLeft(c, now);
      if (left === null) return 'No end date';
      return left === 0 ? 'Last day' : `${left} ${left === 1 ? 'day' : 'days'} left`;
    }
  }
}

const TIME = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });
const WEEKDAY_SHORT = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

/** "Today · 17:52", "Yesterday · 21:40", "Mon 5 Oct · 13:15". Instants from the API carry a zone. */
export function whenGiven(iso: string | undefined, now = new Date()): string {
  if (!iso) return '—';
  const d = new Date(iso);
  const days = Math.round((startOfDay(now).getTime() - startOfDay(d).getTime()) / 86_400_000);
  const day = days === 0 ? 'Today' : days === 1 ? 'Yesterday' : WEEKDAY_SHORT.format(d);
  return `${day} · ${TIME.format(d)}`;
}

const METHODS: Record<string, string> = {
  card: 'Card', apple_pay: 'Apple Pay', google_pay: 'Google Pay', paypal: 'PayPal', link: 'Link', bacs_debit: 'Bank transfer',
};

export function methodLabel(m: string | undefined): string {
  if (!m) return '—';
  return METHODS[m] ?? m.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}

export const DONATION_TAG: Record<Donation['status'], { tone: StatusTone; label: string }> = {
  completed: { tone: 'live', label: 'Successful' },
  pending: { tone: 'ongoing', label: 'Pending' },
  failed: { tone: 'cancelled', label: 'Failed' },
  refunded: { tone: 'finished', label: 'Refunded' },
};

export function averageGift(c: Pick<Campaign, 'raisedAmount' | 'donorCount'>): number {
  return c.donorCount ? Math.round(Number(c.raisedAmount ?? 0) / c.donorCount) : 0;
}

export function monthName(d = new Date()): string {
  return d.toLocaleString('en-GB', { month: 'long' });
}
