'use client';

import { useEffect, useMemo, useState } from 'react';
import { getSettings } from '@/lib/api/settings';
import { getPrayerTimes, getStandingJumuah } from '@/lib/api/prayer-times';
import { getEvents } from '@/lib/api/events';
import { getAnnouncements } from '@/lib/api/announcements';
import { getCampaigns } from '@/lib/api/campaigns';
import { getChannels } from '@/lib/api/channels';
import { money } from '@/lib/campaign-format';
import { computedHijri, isoDay, savedHijri } from '@/lib/prayer-day';
import { previewRows, type PreviewNext, type PreviewRow } from '@/lib/tv-preview';
import type { MasjidSettingsResponse } from '@/types/settings';
import type { JumuahTimeEntry, PrayerTimeResponse } from '@/types/prayer-times';
import type { Announcement, Campaign, Event } from '@/types';

export interface PreviewEvent {
  title: string;
  type: string | null;
  /** TUE / 15 / DEC, as the date tile on the website and TV. */
  weekday: string;
  day: string;
  month: string;
  /** "Tuesday 15 December · 19:30" */
  when: string;
  venue: string | null;
  description: string;
}
export interface PreviewNews { title: string; text: string; date: string }
export interface PreviewCampaign { title: string; category: string; description: string; raised: string; goal: string | null; percent: number }
export interface PreviewFacility { label: string; detail?: string }

/**
 * What the website and TV previews show: the masjid's own data, as the real
 * website (Masjid-Guide-Pages) and TV app (Masjid-Guide-Screens) show it.
 * Like them, a part with nothing to show is left out. Only the prayer times
 * fall back to a sample day, so the previews still look like the real thing.
 */
export interface PreviewContent {
  masjidName: string;
  /** "Run by …" in About, and the footer's © line. */
  organisation: string | null;
  town: string | null;
  /** "60 Crayford High Street, Dartford, DA1 4EF" */
  address: string | null;
  about: string | null;
  logoUrl: string | null;
  phone: string | null;
  email: string | null;
  facilities: PreviewFacility[];
  rows: PreviewRow[];
  next: PreviewNext;
  /** "Thursday 10 December 2026" */
  date: string;
  /** "Thursday 10 December" */
  dayMonth: string;
  hijri: string;
  /** Next Friday, e.g. "11 December"; null without Jumu'ah times. */
  jumuahDate: string | null;
  jumuahSlots: JumuahTimeEntry[];
  clock: string;
  events: PreviewEvent[];
  news: PreviewNews[];
  campaigns: PreviewCampaign[];
  /** Online giving is set up (a payment account), as the website's Donate needs. */
  donationsReady: boolean;
  /** The app's store links, as the website's Get the app needs. */
  appStore: boolean;
  playStore: boolean;
  /** False until today's prayer times are saved (the rows then show the sample day). */
  hasPrayerDay: boolean;
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** "Thursday 10 December" */
function longDate(d: Date): string {
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

/** Reads the wall-clock date and time of an ISO string, without moving it to the browser's zone. */
function wallClock(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(iso);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4] ?? 0), Number(m[5] ?? 0)) : null;
}

const pad = (n: number) => String(n).padStart(2, '0');

function toEvent(e: Event): PreviewEvent | null {
  const d = wallClock(e.date);
  if (!d) return null;
  return {
    title: e.title,
    type: e.type?.trim() || null,
    weekday: DAYS[d.getDay()].slice(0, 3).toUpperCase(),
    day: String(d.getDate()),
    month: MONTHS[d.getMonth()].slice(0, 3).toUpperCase(),
    when: `${longDate(d)} · ${pad(d.getHours())}:${pad(d.getMinutes())}`,
    venue: e.venue?.trim() || null,
    description: e.description?.trim() || '',
  };
}

function toNews(a: Announcement): PreviewNews {
  const when = wallClock(a.sentAt || a.scheduledAt || a.createdAt || '');
  return {
    date: when ? `${when.getDate()} ${MONTHS[when.getMonth()].slice(0, 3)} ${when.getFullYear()}` : '',
    title: a.title,
    text: a.message,
  };
}

function toCampaign(c: Campaign): PreviewCampaign {
  const goal = Number(c.goalAmount) || 0;
  const raised = Number(c.raisedAmount) || 0;
  return {
    title: c.title,
    category: c.category?.trim() || 'Donation campaign',
    description: c.description?.trim() || '',
    raised: money(raised),
    goal: goal > 0 ? money(goal) : null,
    percent: goal > 0 ? Math.min(100, Math.round((raised / goal) * 100)) : 0,
  };
}

/** Capacities and ticked facilities, as the website's About tiles (the member API's names). */
function facilitiesOf(s: MasjidSettingsResponse | null): PreviewFacility[] {
  if (!s) return [];
  const items: PreviewFacility[] = [];
  const { mens, womens } = s.capacity ?? {};
  if (mens) items.push({ label: 'Main prayer hall', detail: `Up to ${mens}` });
  if (womens) items.push({ label: 'Sisters’ prayer hall', detail: `Up to ${womens}` });
  const f = s.facilities;
  if (f?.parking) items.push({ label: 'Parking' });
  if (f?.womensArea && !womens) items.push({ label: 'Women’s Area' });
  if (f?.shoeRacks) items.push({ label: 'Shoe Racks' });
  if (f?.wuduFacilities) items.push({ label: 'Wudu Facilities' });
  if (f?.washroom) items.push({ label: 'Washroom' });
  return items;
}

/** The coming Friday (today on a Friday). */
function nextFriday(now: Date): Date {
  const d = new Date(now);
  d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7));
  return d;
}

interface Loaded {
  settings: MasjidSettingsResponse | null;
  day: PrayerTimeResponse | null;
  jumuah: JumuahTimeEntry[] | null;
  events: Event[];
  news: Announcement[];
  campaigns: Campaign[];
  app: { appStore: boolean; playStore: boolean };
}

/** Loads what the previews show; each part loads on its own and a failed part is left out. */
export function usePreviewContent(fallbackName: string, now: Date): PreviewContent {
  const [loaded, setLoaded] = useState<Loaded>({ settings: null, day: null, jumuah: null, events: [], news: [], campaigns: [], app: { appStore: false, playStore: false } });

  useEffect(() => {
    let live = true;
    const put = <K extends keyof Loaded>(k: K) => (v: Loaded[K]) => { if (live) setLoaded((l) => ({ ...l, [k]: v })); };
    const today = isoDay(new Date());
    getSettings().then(put('settings')).catch(() => undefined);
    getPrayerTimes({ startDate: today, endDate: today, size: 1 }).then((r) => put('day')(r.content[0] ?? null)).catch(() => undefined);
    getStandingJumuah().then(put('jumuah')).catch(() => undefined);
    getEvents({ status: 'published', upcoming: true, collapseSeries: true, size: 3 }).then((r) => put('events')(r.content ?? [])).catch(() => undefined);
    getAnnouncements({ status: 'sent', size: 3 }).then((r) => put('news')(r.content ?? [])).catch(() => undefined);
    getCampaigns({ status: 'active', size: 4 }).then((r) => put('campaigns')(r.content ?? [])).catch(() => undefined);
    getChannels().then((o) => put('app')({ appStore: !!o.app.appStoreUrl, playStore: !!o.app.playStoreUrl })).catch(() => undefined);
    return () => { live = false; };
  }, []);

  return useMemo(() => {
    const { settings: s, day } = loaded;
    const { rows, next } = previewRows(day, now);
    const a = s?.address;
    const address = [a?.line1, a?.line2, a?.city, a?.postcode].map((v) => v?.trim()).filter(Boolean).join(', ');
    const saved = savedHijri(day);
    const hijri = saved && /[a-z]/i.test(saved) ? saved : computedHijri(isoDay(now));
    const slots = (day?.jumuahTimes?.length ? day.jumuahTimes : loaded.jumuah ?? []).filter((j) => j.jamah);
    const friday = nextFriday(now);
    const p = s?.payment;
    return {
      masjidName: s?.name || fallbackName,
      organisation: s?.organisation?.trim() || null,
      town: a?.city?.trim() || null,
      address: address || null,
      about: s?.about?.trim() || null,
      logoUrl: s?.logoUrl || null,
      phone: s?.contact?.phone?.trim() || null,
      email: s?.contact?.email?.trim() || null,
      facilities: facilitiesOf(s),
      rows,
      next,
      date: `${longDate(now)} ${now.getFullYear()}`,
      dayMonth: longDate(now),
      hijri: hijri ? (/AH$/.test(hijri) ? hijri : `${hijri} AH`) : '',
      jumuahDate: slots.length ? `${friday.getDate()} ${MONTHS[friday.getMonth()]}` : null,
      jumuahSlots: slots,
      clock: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
      events: loaded.events.map(toEvent).filter((e): e is PreviewEvent => !!e),
      news: loaded.news.map(toNews),
      campaigns: loaded.campaigns.map(toCampaign),
      donationsReady: !!(p?.bankAccountName?.trim() || p?.bankAccountNumber?.trim()),
      appStore: loaded.app.appStore,
      playStore: loaded.app.playStore,
      hasPrayerDay: !!day,
    };
  }, [loaded, now, fallbackName]);
}

const ORDINALS = ['1st', '2nd', '3rd', '4th', '5th'];
const khutbahOf = (j: JumuahTimeEntry) => j.khutbah?.trim() || j.begins?.trim() || null;

/** Website Jumu'ah band: "Khutbah 12:50 · 1st Jama'ah 13:15 · 2nd Jama'ah 14:10". */
export function jumuahDetail(slots: JumuahTimeEntry[]): string {
  const parts: string[] = [];
  const khutbah = slots.map(khutbahOf).find(Boolean);
  if (khutbah) parts.push(`Khutbah ${khutbah}`);
  const jamaat = slots.map((s) => s.jamah.trim()).filter(Boolean);
  if (jamaat.length === 1) parts.push(`Jama’ah ${jamaat[0]}`);
  else jamaat.forEach((t, i) => parts.push(`${ORDINALS[i] ?? `${i + 1}th`} Jama’ah ${t}`));
  return parts.join(' · ');
}

/** Website next-prayer card: "Jumu'ah: khutbah 12:50 · Jama'ah 13:15 & 14:10". */
export function jumuahShort(slots: JumuahTimeEntry[]): string {
  const khutbah = slots.map(khutbahOf).find(Boolean);
  const jamaat = slots.map((s) => s.jamah.trim()).filter(Boolean);
  const parts: string[] = [];
  if (khutbah) parts.push(`khutbah ${khutbah}`);
  if (jamaat.length) parts.push(`Jama’ah ${jamaat.join(' & ')}`);
  return parts.length ? `Jumu’ah: ${parts.join(' · ')}` : '';
}

/** TV line under the times: "Jumu'ah  ·  Khutbah 12:50  ·  Jama'ah 13:15", or each Jama'ah with its label. */
export function jumuahTvLine(slots: JumuahTimeEntry[]): string | null {
  if (!slots.length) return null;
  const only = slots.length === 1 ? slots[0] : null;
  const k = only ? khutbahOf(only) : null;
  const times = only && k ? `Khutbah ${k}  ·  Jama’ah ${only.jamah}` : slots.map((s) => [s.label?.trim(), s.jamah].filter(Boolean).join(' ')).join('  ·  ');
  return `Jumu’ah  ·  ${times}`;
}
