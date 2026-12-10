import type { AppStatus, ChannelsApp, ChannelsWebsite, TvLayout, TvScreen } from '@/types/channels';
import type { BadgeTone } from '@/components/ui/Badge';
import { tvTheme } from '@/lib/tv-themes';
import { liveLine } from '@/lib/website';

/** The brand colours the app can use (the server accepts only these). */
export const BRAND_COLOURS = [
  { value: '#077734', name: 'Emerald' },
  { value: '#1d4ed8', name: 'Blue' },
  { value: '#8f6806', name: 'Gold' },
  { value: '#36394a', name: 'Slate' },
] as const;

export const APP_NAME_MAX = 30;

/** Where "Book a set-up call" goes; set NEXT_PUBLIC_SETUP_CALL_URL to a booking page. */
export const SETUP_CALL_URL = process.env.NEXT_PUBLIC_SETUP_CALL_URL || 'https://masjidguide.com/help';

/** Where a TV opens Masjid TV to show its pairing code. */
export const TV_ADDRESS = 'tv.masjidguide.com';

export const APP_BADGE: Record<AppStatus, { label: string; tone: BadgeTone }> = {
  not_started: { label: 'Set up with our team', tone: 'brand' },
  in_review: { label: 'In review', tone: 'gold' },
  live: { label: 'Live', tone: 'brand' },
};

export function appSummary(app: ChannelsApp): string {
  if (app.status === 'not_started') {
    return 'Your own app on the App Store and Google Play — our team sets it up with you. Book a short call to get started.';
  }
  if (app.status === 'in_review') {
    return `“${app.name}” is with Apple and Google for review. It usually takes a few days.`;
  }
  const people = `${app.installs.toLocaleString('en-GB')} ${app.installs === 1 ? 'person has' : 'people have'} it`;
  const version = app.version ? ` · Version ${app.version}` : '';
  return `“${app.name}” on the App Store and Google Play${version} · ${people}`;
}

/** Both store links are saved: until then there is no QR code or ready-to-send message (Figma 09.24). */
export function hasStoreLinks(app: Pick<ChannelsApp, 'appStoreUrl' | 'playStoreUrl'>): boolean {
  return !!(app.appStoreUrl && app.playStoreUrl);
}

/** A link without its https://, as the design shows it. */
export function shortLink(url: string | null): string {
  return url ? url.replace(/^https?:\/\//, '').replace(/\/$/, '') : '';
}

/** Both store links on two lines, for "Copy store links". */
export function storeLinksText(app: ChannelsApp): string {
  return [
    app.appStoreUrl && `iPhone: ${app.appStoreUrl}`,
    app.playStoreUrl && `Android: ${app.playStoreUrl}`,
  ].filter(Boolean).join('\n');
}

export function themeName(theme: string): string {
  return tvTheme(theme).name;
}

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** "today, 14:35", "yesterday, 09:10" or "7 Oct 2026". */
export function whenText(iso: string, now = new Date()): string {
  const d = new Date(iso);
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  if (sameDay(d, now)) return `today, ${time}`;
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (sameDay(d, yesterday)) return `yesterday, ${time}`;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** "abubakar.masjidguide.com · Classic look · Switched on 7 Oct 2026". */
export function websiteSummary(w: ChannelsWebsite): string {
  return `${w.address} · ${liveLine(w)}`;
}

export function websitePublished(w: ChannelsWebsite): string | null {
  if (!w.publishedAt) return null;
  return `Last published ${whenText(w.publishedAt)}${w.publishedBy ? ` by ${w.publishedBy}` : ''}`;
}

/** "Main hall — online", or why a screen is offline and what to check. */
export function screenLine(s: TvScreen): string {
  if (s.online) return `${s.name} — online`;
  if (!s.lastSeenAt) return `${s.name} — hasn’t checked in yet. Check the TV is on and on Wi-Fi.`;
  const since = new Date(s.lastSeenAt).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  return `${s.name} — offline since ${since}. Check the TV is on and on Wi-Fi.`;
}

export function screensBadge(count: number): string {
  if (count === 0) return 'No screens yet';
  return count === 1 ? '1 screen' : `${count} screens`;
}

/** Under a screen's name: "Online · checked just now" or why it's offline. */
export const TV_LAYOUTS: { id: TvLayout; label: string; description: string }[] = [
  { id: 'classic', label: 'Classic', description: 'Prayer times with announcements, events and appeals beside them.' },
  { id: 'big', label: 'Big times', description: 'Large prayer times only, easy to read from the back of the hall.' },
];

export function layoutLabel(layout: TvLayout | undefined): string {
  return TV_LAYOUTS.find((l) => l.id === layout)?.label ?? 'Classic';
}

export function screenStatus(s: TvScreen, now = new Date()): string {
  if (s.online) {
    const mins = s.lastSeenAt ? Math.max(0, Math.round((now.getTime() - new Date(s.lastSeenAt).getTime()) / 60000)) : 0;
    return `Online · checked ${mins < 1 ? 'just now' : `${mins} min ago`}`;
  }
  if (!s.lastSeenAt) return 'Hasn’t checked in yet — check the TV is on and connected to Wi-Fi';
  const since = new Date(s.lastSeenAt).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  return `Offline since ${since} — check the TV is on and connected to Wi-Fi`;
}
