import { parseServerTime } from '@/lib/masjid-time';
import type { ChannelsWebsite, WebsiteSections } from '@/types/channels';
import { siteTheme } from './site-themes';

/** The parts of the website an admin can switch off (Figma 09.06 step 3). */
export const WEBSITE_SECTIONS: { key: keyof WebsiteSections; label: string }[] = [
  { key: 'prayerTimes', label: 'Prayer times & Jama’ah' },
  { key: 'events', label: 'Events' },
  { key: 'announcements', label: 'Announcements' },
  { key: 'donate', label: 'Donate button & campaigns' },
  { key: 'about', label: 'About, services & contact' },
];

export const ALL_SECTIONS: WebsiteSections = { prayerTimes: true, events: true, announcements: true, donate: true, about: true };

/** What each section is called in a sentence. */
const SECTION_WORDS: Record<keyof WebsiteSections, string> = {
  prayerTimes: 'prayer times',
  events: 'events',
  announcements: 'announcements',
  donate: 'donations',
  about: 'contact',
};

/** "Shows prayer times, events, announcements, donations and contact" (Figma 09.02 Website card). */
export function sectionsShowing(s: WebsiteSections): string {
  const on = WEBSITE_SECTIONS.filter((o) => s[o.key]).map((o) => SECTION_WORDS[o.key]);
  if (on.length === 0) return 'Nothing shows yet · turn parts on in Manage website';
  const list = on.length === 1 ? on[0] : `${on.slice(0, -1).join(', ')} and ${on[on.length - 1]}`;
  return `Shows ${list}`;
}

export function sameSections(a: WebsiteSections, b: WebsiteSections): boolean {
  return WEBSITE_SECTIONS.every((o) => a[o.key] === b[o.key]);
}

function shortDate(iso: string): string {
  return parseServerTime(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** "Classic look · Switched on 7 Oct 2026". */
export function liveLine(w: ChannelsWebsite): string {
  const look = `${siteTheme(w.look).name} look`;
  return w.publishedAt ? `${look} · Switched on ${shortDate(w.publishedAt)}` : look;
}

/** "Live since 7 Oct 2026 · Classic look". */
export function liveSince(w: ChannelsWebsite): string {
  const look = `${siteTheme(w.look).name} look`;
  return w.publishedAt ? `Live since ${shortDate(w.publishedAt)} · ${look}` : look;
}
