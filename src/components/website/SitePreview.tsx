import type { CSSProperties } from 'react';
import { headingFont, type SiteTheme } from '@/lib/site-themes';
import type { PreviewRow } from '@/lib/tv-preview';
import type { WebsiteSections } from '@/types/channels';

interface SitePreviewProps {
  theme: SiteTheme;
  masjidName: string;
  address: string;
  sections: WebsiteSections;
  rows: PreviewRow[];
  next: { label: string; inMinutes: number } | null;
  date: string;
  /** A thumbnail for the look picker: no browser bar, the top of the home page only. */
  compact?: boolean;
}

/**
 * A scaled-down masjid website home page (Figma 09.06 "Preview" and 09.08
 * "What visitors see right now") in the chosen look. Sizes are in container
 * widths so it scales with its column; the parent sets @container.
 */
export default function SitePreview({ theme: t, masjidName, address, sections, rows, next, date, compact }: SitePreviewProps) {
  const heading: CSSProperties = { fontFamily: headingFont(t) };
  const button = (bg: string, fg: string, border?: string): CSSProperties => ({
    backgroundColor: bg, color: fg, borderRadius: `${Math.min(t.radiusButton, 99) / 14}cqw`, border: border ? `0.08cqw solid ${border}` : undefined,
  });
  const card: CSSProperties = { borderRadius: `${t.radiusCard / 14}cqw` };
  const links = [
    'Home',
    sections.prayerTimes && 'Prayer times',
    sections.events && 'Events',
    sections.announcements && 'News',
    sections.about && 'About',
    'Contact',
  ].filter(Boolean) as string[];
  const nextRow = rows.find((r) => r.next);

  const site = (
    <div className={`aspect-[16/10] overflow-hidden`} style={{ backgroundColor: t.pageBg, color: t.text }} aria-hidden="true">
      {/* Navigation */}
      <div className="flex items-center gap-[2cqw] px-[3.5cqw] py-[1.4cqw] border-b-[0.08cqw]" style={{ backgroundColor: t.navBg, color: t.navText, borderColor: t.navBorder }}>
        <div className="flex items-center gap-[0.8cqw] min-w-0">
          <span className="size-[2.6cqw] shrink-0" style={{ backgroundColor: t.brand, borderRadius: `${Math.min(t.radiusCard, 12) / 14}cqw` }} />
          <span className="flex flex-col min-w-0">
            <span className="font-semibold text-[1cqw] leading-[1.2] truncate" style={heading}>{masjidName}</span>
            <span className="text-[0.7cqw] leading-[1.2] opacity-70 truncate">{address}</span>
          </span>
        </div>
        <div className="flex-1 flex justify-center gap-[1.8cqw] min-w-0 overflow-hidden">
          {links.map((l, i) => (
            <span key={l} className="text-[0.85cqw] leading-[1.6] whitespace-nowrap" style={i === 0 ? { color: t.navBg === t.heroBg ? t.heroAccent : t.brand, fontWeight: 600 } : undefined}>{l}</span>
          ))}
        </div>
        <span className="px-[1cqw] py-[0.4cqw] text-[0.8cqw] whitespace-nowrap" style={button('transparent', t.navText, t.navBorder)}>Get the app</span>
        {sections.donate && <span className="px-[1.1cqw] py-[0.4cqw] text-[0.8cqw] font-semibold whitespace-nowrap" style={button(t.brand, t.onBrand)}>Donate</span>}
      </div>

      {/* Hero */}
      <div className="relative flex items-center gap-[3cqw] px-[3.5cqw] py-[3.5cqw]" style={{ backgroundColor: t.heroBg, color: t.heroText }}>
        <div className="absolute inset-0 opacity-[0.08]" style={{ backgroundImage: `radial-gradient(${t.pattern} 0.25cqw, transparent 0.3cqw)`, backgroundSize: '3cqw 3cqw' }} />
        <div className="relative flex-[1.6] min-w-0 flex flex-col gap-[1cqw]">
          <span className="text-[0.7cqw] font-semibold tracking-[0.1cqw] uppercase" style={{ color: t.heroAccent }}>Assalamu alaikum — welcome to</span>
          <span className="font-bold text-[3.4cqw] leading-[1.1]" style={heading}>{masjidName}</span>
          <span className="text-[0.95cqw] leading-[1.5]" style={{ color: t.heroMuted }}>
            Prayer times, Jumu’ah, events and news from {masjidName} — and a warm welcome for visitors.
          </span>
          <span className="flex gap-[0.8cqw] pt-[0.4cqw]">
            {sections.prayerTimes && <span className="px-[1.4cqw] py-[0.6cqw] text-[0.85cqw] font-semibold" style={button(t.heroAccent, t.onHeroAccent)}>Today’s prayer times</span>}
            <span className="px-[1.4cqw] py-[0.6cqw] text-[0.85cqw] font-semibold" style={button(t.heroCard, t.heroCardText, t.heroCardBorder)}>Plan your visit</span>
          </span>
        </div>
        {sections.prayerTimes && (
          <div className="relative flex-1 min-w-0 flex flex-col gap-[0.6cqw] p-[1.6cqw] border-[0.08cqw]" style={{ ...card, backgroundColor: t.heroCard, borderColor: t.heroCardBorder, color: t.heroCardText }}>
            <span className="flex items-center justify-between gap-[1cqw]">
              <span className="text-[0.65cqw] font-semibold tracking-[0.08cqw] uppercase" style={{ color: t.heroCardMuted }}>Next prayer</span>
              {next && <span className="px-[0.6cqw] py-[0.15cqw] text-[0.65cqw] rounded-full" style={{ backgroundColor: t.accentSubtle, color: t.accent }}>in {next.inMinutes} min</span>}
            </span>
            <span className="font-bold text-[1.8cqw] leading-[1.2]" style={heading}>{nextRow?.label ?? next?.label ?? 'Fajr'}</span>
            <span className="flex gap-[2cqw]">
              <span className="flex flex-col">
                <span className="text-[0.65cqw]" style={{ color: t.heroCardMuted }}>Jama’ah</span>
                <span className="font-bold text-[2.2cqw] leading-[1.1]" style={heading}>{shown(nextRow?.jamaah) || '—'}</span>
              </span>
              <span className="flex flex-col">
                <span className="text-[0.65cqw]" style={{ color: t.heroCardMuted }}>Begins</span>
                <span className="font-semibold text-[1.2cqw] leading-[1.4]">{shown(nextRow?.begins) || '—'}</span>
              </span>
            </span>
            <span className="text-[0.65cqw] pt-[0.4cqw] border-t-[0.08cqw]" style={{ color: t.heroCardMuted, borderColor: t.border }}>{date}</span>
          </div>
        )}
      </div>

      {/* Below the hero: today's prayer times, then the other sections */}
      <div className="flex flex-col gap-[1.6cqw] px-[3.5cqw] py-[2.4cqw]">
        {sections.prayerTimes && (
          <div className="flex flex-col gap-[1cqw]">
            <span className="flex items-end justify-between">
              <span className="flex flex-col gap-[0.3cqw]">
                <span className="text-[0.65cqw] font-semibold tracking-[0.08cqw] uppercase" style={{ color: t.accent }}>Today · {date.split(',')[0]}</span>
                <span className="font-semibold text-[1.4cqw]" style={heading}>Prayer times</span>
              </span>
              <span className="text-[0.75cqw]" style={{ color: t.brand }}>Full timetable →</span>
            </span>
            <span className="grid grid-cols-6 gap-[0.8cqw]">
              {(rows.length ? rows : PLACEHOLDER_ROWS).map((r) => (
                <span key={r.label} className="flex flex-col gap-[0.3cqw] p-[1cqw] border-[0.08cqw]" style={{ ...card, backgroundColor: r.next ? t.brand : t.surface, color: r.next ? t.onBrand : t.text, borderColor: r.next ? t.brand : t.border }}>
                  <span className="text-[0.8cqw] font-semibold">{r.label}</span>
                  <span className="font-bold text-[1.3cqw]" style={heading}>{shown(r.jamaah) || shown(r.begins) || '—'}</span>
                  <span className="text-[0.6cqw] opacity-70">{shown(r.begins) && shown(r.jamaah) ? `Begins ${r.begins}` : ''}</span>
                </span>
              ))}
            </span>
          </div>
        )}
        <span className="flex gap-[1cqw]">
          {OTHER_SECTIONS.filter((o) => sections[o.key]).map((o) => (
            <span key={o.key} className="flex-1 min-w-0 flex flex-col gap-[0.5cqw] p-[1.4cqw] border-[0.08cqw]" style={{ ...card, backgroundColor: t.surface, borderColor: t.border }}>
              <span className="text-[0.65cqw] font-semibold tracking-[0.08cqw] uppercase" style={{ color: t.accent }}>{o.eyebrow}</span>
              <span className="font-semibold text-[1.1cqw]" style={heading}>{o.title()}</span>
              <span className="h-[0.5cqw] w-[70%] rounded-full" style={{ backgroundColor: t.surfaceAlt }} />
              <span className="h-[0.5cqw] w-[50%] rounded-full" style={{ backgroundColor: t.surfaceAlt }} />
            </span>
          ))}
        </span>
      </div>
    </div>
  );

  if (compact) return site;
  return (
    <div className="flex flex-col rounded-[16px] border border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] overflow-hidden">
      <div className="flex items-center gap-[12px] px-[12px] py-[8px] border-b border-[var(--color-border-default)]">
        <span className="flex gap-[6px]" aria-hidden="true">
          {[0, 1, 2].map((i) => <span key={i} className="size-[8px] rounded-full bg-[var(--color-border-strong)]" />)}
        </span>
        <span className="flex-1 min-w-0 px-[12px] py-[4px] rounded-full bg-[var(--color-bg-surface)] font-inter text-[12px] leading-[16px] text-[var(--color-text-secondary)] truncate">{address}</span>
      </div>
      <div className="@container">{site}</div>
    </div>
  );
}

/** A time to show, or empty when there is none ('—' or blank). */
function shown(v: string | undefined): string {
  return v && v !== '—' ? v : '';
}

const PLACEHOLDER_ROWS: PreviewRow[] = ['Fajr', 'Sunrise', 'Zuhr', 'Asr', 'Maghrib', 'Isha'].map((label) => ({ label, begins: '', jamaah: '', next: false }));

const OTHER_SECTIONS: { key: keyof WebsiteSections; eyebrow: string; title: () => string }[] = [
  { key: 'events', eyebrow: 'What’s on', title: () => 'Upcoming events' },
  { key: 'announcements', eyebrow: 'News', title: () => 'Announcements' },
  { key: 'donate', eyebrow: 'Donate', title: () => 'Support the masjid' },
  { key: 'about', eyebrow: 'About', title: () => 'About the masjid' },
];
