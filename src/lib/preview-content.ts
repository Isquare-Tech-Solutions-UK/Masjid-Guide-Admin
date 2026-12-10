'use client';

import { useEffect, useMemo, useState } from 'react';
import { getSettings } from '@/lib/api/settings';
import { getPrayerTimes, getStandingJumuah } from '@/lib/api/prayer-times';
import { getEvents } from '@/lib/api/events';
import { getAnnouncements } from '@/lib/api/announcements';
import { getCampaigns } from '@/lib/api/campaigns';
import { money, count } from '@/lib/campaign-format';
import { computedHijri, isoDay, savedHijri } from '@/lib/prayer-day';
import { previewRows, type PreviewNext, type PreviewRow } from '@/lib/tv-preview';
import type { MasjidSettingsResponse } from '@/types/settings';
import type { JumuahTimeEntry, PrayerTimeResponse } from '@/types/prayer-times';
import type { Announcement, Campaign, Event } from '@/types';

export interface PreviewEvent { title: string; type: string; day: string; month: string; when: string; venue: string }
export interface PreviewNews { title: string; text: string; date: string; tag: string }
export interface PreviewCampaign { title: string; text: string; raised: string; goal: string; donors: string; percent: number }

/** Everything the website and TV previews show, from the masjid's own data, with realistic samples for what isn't set up yet. */
export interface PreviewContent {
  masjidName: string;
  town: string;
  /** "60 Crayford High Street, Dartford DA1 4EF" */
  address: string;
  about: string;
  logoUrl: string | null;
  phone: string;
  email: string;
  rows: PreviewRow[];
  next: PreviewNext;
  /** "Wednesday 7 October 2026" */
  date: string;
  /** "26 Rabiʻ II 1448 AH" */
  hijri: string;
  /** "Khutbah 13:00 · Jama'ah 13:15 and 14:00" */
  jumuah: string;
  clock: string;
  month: string;
  events: PreviewEvent[];
  news: PreviewNews[];
  campaign: PreviewCampaign;
  /** False until today's prayer times are saved (the rows then show the sample day). */
  hasPrayerDay: boolean;
}

const SAMPLE_EVENTS: PreviewEvent[] = [
  { title: 'Family Seerah evening', type: 'Talk', day: '16', month: 'Oct', when: 'Friday 16 Oct · 19:30', venue: 'Main hall' },
  { title: 'Sisters’ Qur’an circle', type: 'Class', day: '17', month: 'Oct', when: 'Saturday 17 Oct · 11:00', venue: 'Community room' },
  { title: 'Youth football and dinner', type: 'Youth', day: '18', month: 'Oct', when: 'Sunday 18 Oct · 16:00', venue: 'Crayford sports centre' },
];

const SAMPLE_NEWS: PreviewNews[] = [
  { tag: 'Notice', date: '5 Oct', title: 'Car park closed this Saturday', text: 'The car park is being resurfaced. Please walk or use the high street car park for Fajr and Zuhr.' },
  { tag: 'Classes', date: '2 Oct', title: 'New Arabic classes for children', text: 'Weekend Arabic for ages 6 to 12 starts after half term. Places are limited, so register early.' },
  { tag: 'Update', date: '28 Sep', title: 'Thank you for the roof appeal', text: 'JazakAllahu khairan to everyone who gave. Work on the main hall roof begins next month.' },
];

const SAMPLE_CAMPAIGN: PreviewCampaign = {
  title: 'Roof repair appeal',
  text: 'Help us repair the main hall roof before winter, so the masjid stays warm and dry for every prayer.',
  raised: '£18,450', goal: '£25,000', donors: '312', percent: 74,
};

const SAMPLE_ABOUT = 'A place of worship, learning and service for the whole community. Five daily prayers, Jumu’ah, classes for every age, and a warm welcome for visitors.';

function hhmm(v: string | undefined | null): string {
  const m = v ? /(\d{1,2}):(\d{2})/.exec(v) : null;
  return m ? `${m[1].padStart(2, '0')}:${m[2]}` : '';
}

function jumuahLine(slots: JumuahTimeEntry[] | null | undefined): string {
  const list = (slots ?? []).filter((s) => s.jamah);
  if (!list.length) return 'Khutbah 13:00 · Jama’ah 13:15 and 14:00';
  const khutbah = hhmm(list[0].khutbah || list[0].begins);
  const jamaahs = list.map((s) => hhmm(s.jamah)).filter(Boolean);
  const j = jamaahs.length > 1 ? `${jamaahs.slice(0, -1).join(', ')} and ${jamaahs[jamaahs.length - 1]}` : jamaahs[0];
  return `${khutbah ? `Khutbah ${khutbah} · ` : ''}Jama’ah ${j}`;
}

function toEvent(e: Event): PreviewEvent {
  const d = new Date(e.date);
  const time = /T(\d{2}:\d{2})/.exec(e.date)?.[1];
  return {
    title: e.title,
    type: e.type || 'Event',
    day: String(d.getDate()),
    month: d.toLocaleDateString('en-GB', { month: 'short' }),
    when: `${d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}${time && time !== '00:00' ? ` · ${time}` : ''}`,
    venue: e.venue || 'At the masjid',
  };
}

function toNews(a: Announcement): PreviewNews {
  const when = a.sentAt || a.scheduledAt || a.createdAt;
  return {
    tag: a.important ? 'Important' : 'Notice',
    date: when ? new Date(when).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '',
    title: a.title,
    text: a.message,
  };
}

function toCampaign(c: Campaign): PreviewCampaign {
  const goal = Number(c.goalAmount) || 0;
  const raised = Number(c.raisedAmount) || 0;
  return {
    title: c.title,
    text: c.description || SAMPLE_CAMPAIGN.text,
    raised: money(raised),
    goal: money(goal),
    donors: count(c.donorCount ?? 0),
    percent: goal > 0 ? Math.min(100, Math.round((raised / goal) * 100)) : 0,
  };
}

interface Loaded {
  settings: MasjidSettingsResponse | null;
  day: PrayerTimeResponse | null;
  jumuah: JumuahTimeEntry[] | null;
  events: Event[];
  news: Announcement[];
  campaign: Campaign | null;
}

/**
 * Loads what the previews show. Each part loads on its own; a part that fails
 * or is empty falls back to the sample, so the preview never shows blanks.
 */
export function usePreviewContent(fallbackName: string, now: Date): PreviewContent {
  const [loaded, setLoaded] = useState<Loaded>({ settings: null, day: null, jumuah: null, events: [], news: [], campaign: null });

  useEffect(() => {
    let live = true;
    const put = <K extends keyof Loaded>(k: K) => (v: Loaded[K]) => { if (live) setLoaded((l) => ({ ...l, [k]: v })); };
    const today = isoDay(new Date());
    getSettings().then(put('settings')).catch(() => undefined);
    getPrayerTimes({ startDate: today, endDate: today, size: 1 }).then((r) => put('day')(r.content[0] ?? null)).catch(() => undefined);
    getStandingJumuah().then(put('jumuah')).catch(() => undefined);
    getEvents({ status: 'published', upcoming: true, collapseSeries: true, size: 3 }).then((r) => put('events')(r.content ?? [])).catch(() => undefined);
    getAnnouncements({ status: 'sent', size: 3 }).then((r) => put('news')(r.content ?? [])).catch(() => undefined);
    getCampaigns({ status: 'active', size: 1 }).then((r) => put('campaign')(r.content?.[0] ?? null)).catch(() => undefined);
    return () => { live = false; };
  }, []);

  return useMemo(() => {
    const { settings: s, day } = loaded;
    const { rows, next } = previewRows(day, now);
    const a = s?.address;
    const street = [a?.line1, a?.line2].filter(Boolean).join(', ');
    const place = [a?.city, a?.postcode].filter(Boolean).join(' ');
    const today = isoDay(now);
    const hijri = (day && savedHijri(day) && /[a-z]/i.test(savedHijri(day)!) ? savedHijri(day)! : computedHijri(today));
    return {
      masjidName: s?.name || fallbackName,
      town: a?.city || 'Dartford',
      address: street || place ? [street, place].filter(Boolean).join(', ') : '60 Crayford High Street, Dartford DA1 4EF',
      about: s?.about?.trim() || SAMPLE_ABOUT,
      logoUrl: s?.logoUrl || null,
      phone: s?.contact?.phone || '01322 555 014',
      email: s?.contact?.email || 'info@yourmasjid.org',
      rows,
      next,
      date: now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(',', ''),
      hijri: hijri ? (/AH$/.test(hijri) ? hijri : `${hijri} AH`) : '',
      jumuah: jumuahLine(day?.jumuahTimes?.length ? day.jumuahTimes : loaded.jumuah),
      clock: now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
      month: now.toLocaleDateString('en-GB', { month: 'long' }),
      events: loaded.events.length ? loaded.events.map(toEvent) : SAMPLE_EVENTS,
      news: loaded.news.length ? loaded.news.map(toNews) : SAMPLE_NEWS,
      campaign: loaded.campaign ? toCampaign(loaded.campaign) : SAMPLE_CAMPAIGN,
      hasPrayerDay: !!day,
    };
  }, [loaded, now, fallbackName]);
}
