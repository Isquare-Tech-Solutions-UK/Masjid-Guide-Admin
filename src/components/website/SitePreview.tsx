import type { CSSProperties, ReactNode } from 'react';
import { headingFont, type SiteTheme } from '@/lib/site-themes';
import type { PreviewContent } from '@/lib/preview-content';
import { countdownText, type PreviewRow } from '@/lib/tv-preview';
import type { WebsiteSections } from '@/types/channels';
import PreviewQr from './PreviewQr';

interface SitePreviewProps {
  theme: SiteTheme;
  content: PreviewContent;
  /** The website's address, shown in the browser bar. */
  address: string;
  sections: WebsiteSections;
  /** A thumbnail for the look picker: no browser bar, the top of the home page only. */
  compact?: boolean;
}

/** Design pixels of the 1440 px wide website frame, as container widths. */
const px = (n: number) => `${(n / 14.4).toFixed(3)}cqw`;
const ARABIC = '"Noto Sans Arabic", "Geeza Pro", Tahoma, sans-serif';
const BODY = 'var(--font-inter), Inter, system-ui, sans-serif';

const PRAYER_ICON: Record<string, string> = {
  fajr: '/icons/home/fajr.svg', sunrise: '/icons/home/sunrise.svg', zuhr: '/icons/home/zuhr.svg',
  asr: '/icons/home/asr.svg', maghrib: '/icons/home/maghrib.svg', isha: '/icons/home/isha.svg',
};

/** A design icon in the current text colour, sized in design pixels. */
function Glyph({ src, size, style }: { src: string; size: number; style?: CSSProperties }) {
  return <span aria-hidden="true" className="mask-icon" style={{ '--icon': `url("${src}")`, width: px(size), height: px(size), ...style } as CSSProperties} />;
}

/** The star-and-square pattern of the hero (Figma "Pattern"). */
function Pattern({ colour, opacity }: { colour: string; opacity: number }) {
  return (
    <span
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none"
      style={{
        backgroundColor: colour, opacity,
        WebkitMask: `url("/icons/preview/pattern-tile.svg") 0 0 / ${px(120)} ${px(120)} repeat`,
        mask: `url("/icons/preview/pattern-tile.svg") 0 0 / ${px(120)} ${px(120)} repeat`,
      }}
    />
  );
}

/**
 * The masjid website's home page (Figma 09.06 "Preview", 09.08 "What visitors
 * see right now", 09.10 looks) in the chosen look, with the masjid's own name,
 * prayer times, events, news and appeal. Sizes are container widths of the
 * 1440 px design, so it scales with its column; the parent sets @container.
 * The full preview scrolls through the whole page.
 */
export default function SitePreview({ theme: t, content: c, address, sections, compact }: SitePreviewProps) {
  const heading: CSSProperties = { fontFamily: headingFont(t) };
  const radius = (n: number) => (n >= 999 ? '999px' : px(n));
  const button = (bg: string, fg: string, border?: string): CSSProperties => ({
    backgroundColor: bg, color: fg, borderRadius: radius(t.radiusButton), border: border ? `${px(1)} solid ${border}` : undefined,
  });
  const cardR = px(t.radiusCard);
  const links = ['Home', sections.prayerTimes && 'Prayer times', sections.events && 'Events', sections.announcements && 'News', sections.about && 'About', 'Contact'].filter(Boolean) as string[];
  const navActive = t.navBg === t.heroBg ? t.heroAccent : t.brand;
  const weekday = c.date.split(' ').slice(0, 3).join(' ');

  const logo = (size: number, bg: string, fg: string) => (
    <span className="shrink-0 flex items-center justify-center overflow-hidden" style={{ width: px(size), height: px(size), backgroundColor: bg, color: fg, borderRadius: px(Math.min(t.radiusCard, 12)) }}>
      {c.logoUrl
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={c.logoUrl} alt="" className="size-full object-cover" />
        : <Glyph src="/icons/nav/mosque.svg" size={size * 0.55} />}
    </span>
  );

  const site = (
    <div style={{ backgroundColor: t.pageBg, color: t.text, fontFamily: BODY }} aria-hidden="true">
      {/* Navigation */}
      <div className="flex items-center" style={{ gap: px(32), padding: `${px(18)} ${px(80)}`, backgroundColor: t.navBg, color: t.navText, borderBottom: `${px(1)} solid ${t.navBorder}` }}>
        <div className="flex items-center min-w-0" style={{ gap: px(12) }}>
          {logo(44, t.navBg === t.brand ? t.onBrand : t.brand, t.navBg === t.brand ? t.brand : t.onBrand)}
          <span className="flex flex-col min-w-0">
            <span className="font-bold truncate" style={{ ...heading, fontSize: px(20), lineHeight: 1.2 }}>{c.masjidName}</span>
            <span className="truncate" style={{ fontSize: px(14), lineHeight: 1.3, opacity: 0.7 }}>{c.town}</span>
          </span>
        </div>
        <div className="flex-1 flex justify-center min-w-0 overflow-hidden" style={{ gap: px(32) }}>
          {links.map((l, i) => (
            <span key={l} className="whitespace-nowrap" style={{ fontSize: px(16), lineHeight: 1.5, paddingBottom: px(4), ...(i === 0 ? { color: navActive, fontWeight: 600, borderBottom: `${px(2)} solid ${navActive}` } : { borderBottom: `${px(2)} solid transparent` }) }}>{l}</span>
          ))}
        </div>
        <span className="whitespace-nowrap font-medium" style={{ ...button('transparent', t.navText, t.navBorder === t.navBg ? t.border : t.navBorder), fontSize: px(14), padding: `${px(11)} ${px(20)}` }}>Get the app</span>
        {sections.donate && <span className="whitespace-nowrap font-semibold" style={{ ...button(t.brand, t.onBrand), fontSize: px(14), padding: `${px(11)} ${px(20)}` }}>Donate</span>}
      </div>

      {/* Hero */}
      <div className="relative flex items-center" style={{ gap: px(64), padding: `${px(88)} ${px(80)} ${px(96)}`, backgroundColor: t.heroBg, color: t.heroText }}>
        <Pattern colour={t.pattern} opacity={0.08} />
        <div className="relative flex-1 min-w-0 flex flex-col" style={{ gap: px(20) }}>
          <span className="font-semibold uppercase" style={{ fontSize: px(13), letterSpacing: px(1.3), color: t.heroAccent }}>Assalamu alaikum — welcome to</span>
          <span className="font-bold" style={{ ...heading, fontSize: px(64), lineHeight: 1.08 }}>{c.masjidName}</span>
          <span style={{ fontSize: px(18), lineHeight: 1.55, color: t.heroMuted, maxWidth: px(620) }}>{clip(c.about, 220)}</span>
          <span className="flex flex-wrap" style={{ gap: px(12), paddingTop: px(8) }}>
            {sections.prayerTimes && <span className="font-semibold" style={{ ...button(t.heroAccent, t.onHeroAccent), fontSize: px(16), padding: `${px(16)} ${px(28)}` }}>Today’s prayer times</span>}
            <span className="font-semibold" style={{ ...button(t.heroCard, t.heroCardText, t.heroCardBorder), fontSize: px(16), padding: `${px(16)} ${px(28)}` }}>Plan your visit</span>
          </span>
          <span className="flex flex-wrap items-center" style={{ gap: px(28), paddingTop: px(12), fontSize: px(14), color: t.heroMuted }}>
            <span className="flex items-center" style={{ gap: px(8) }}><Glyph src="/icons/events/location.svg" size={18} style={{ color: t.heroAccent }} />{c.address}</span>
            <span className="flex items-center" style={{ gap: px(8) }}><Glyph src="/icons/ui/clock.svg" size={18} style={{ color: t.heroAccent }} />Open daily from Fajr until Isha</span>
          </span>
        </div>
        {sections.prayerTimes && (
          <div className="relative shrink-0 flex flex-col" style={{ width: px(460), gap: px(14), padding: `${px(28)} ${px(32)}`, borderRadius: cardR, backgroundColor: t.heroCard, border: `${px(1)} solid ${t.heroCardBorder}`, color: t.heroCardText, boxShadow: `0 ${px(24)} ${px(48)} rgba(0,0,0,0.18)` }}>
            <span className="flex items-center justify-between" style={{ gap: px(12) }}>
              <span className="font-semibold uppercase" style={{ fontSize: px(13), letterSpacing: px(1.3), color: t.heroCardMuted }}>Next prayer</span>
              <span className="rounded-full font-medium" style={{ fontSize: px(13), padding: `${px(4)} ${px(12)}`, backgroundColor: t.accentSubtle, color: t.accent }}>in {countdownText(c.next.inMinutes)}</span>
            </span>
            <span className="flex items-baseline" style={{ gap: px(14) }}>
              <span className="font-bold" style={{ ...heading, fontSize: px(44), lineHeight: 1.1 }}>{c.next.label}</span>
              <span style={{ fontFamily: ARABIC, fontSize: px(22), color: t.heroCardMuted }}>{c.next.arabic}</span>
            </span>
            <span className="flex items-end" style={{ gap: px(40) }}>
              <span className="flex flex-col" style={{ gap: px(2) }}>
                <span style={{ fontSize: px(14), color: t.heroCardMuted }}>Jama’ah</span>
                <span className="font-bold" style={{ ...heading, fontSize: px(56), lineHeight: 1 }}>{c.next.jamaah}</span>
              </span>
              <span className="flex flex-col" style={{ gap: px(2), paddingBottom: px(4) }}>
                <span style={{ fontSize: px(14), color: t.heroCardMuted }}>Begins</span>
                <span className="font-semibold" style={{ ...heading, fontSize: px(32), lineHeight: 1 }}>{c.next.begins}</span>
              </span>
            </span>
            <span className="flex flex-col" style={{ gap: px(4), paddingTop: px(14), borderTop: `${px(1)} solid ${t.border}` }}>
              <span className="font-semibold" style={{ fontSize: px(14) }}>{c.date}{c.hijri ? ` · ${c.hijri}` : ''}</span>
              <span style={{ fontSize: px(13), color: t.heroCardMuted }}>Jumu’ah: {c.jumuah}</span>
            </span>
          </div>
        )}
      </div>

      {/* Today's prayer times */}
      {sections.prayerTimes && (
        <Section t={t} eyebrow={`Today · ${weekday}`} title="Prayer times" link="Full timetable →">
          <span className="grid grid-cols-6" style={{ gap: px(16) }}>
            {c.rows.map((r) => <PrayerCard key={r.key} t={t} row={r} heading={heading} radius={cardR} />)}
          </span>
          <span className="flex items-center justify-between" style={{ gap: px(24), marginTop: px(24), padding: `${px(20)} ${px(28)}`, borderRadius: cardR, backgroundColor: t.brandSubtle, color: t.text }}>
            <span className="flex flex-col" style={{ gap: px(4) }}>
              <span className="font-bold" style={{ ...heading, fontSize: px(20) }}>Jumu’ah every Friday</span>
              <span style={{ fontSize: px(15), color: t.textMuted }}>{c.jumuah}</span>
            </span>
            <span className="font-semibold whitespace-nowrap" style={{ ...button(t.surface, t.brand, t.border), fontSize: px(14), padding: `${px(12)} ${px(20)}` }}>Download {c.month} timetable (PDF)</span>
          </span>
        </Section>
      )}

      {/* Upcoming events */}
      {sections.events && (
        <Section t={t} eyebrow="What’s on" title="Upcoming events" link="All events →" alt>
          <span className="grid grid-cols-3" style={{ gap: px(20) }}>
            {c.events.slice(0, 3).map((e) => (
              <span key={e.title + e.when} className="flex min-w-0" style={{ gap: px(18), padding: px(22), borderRadius: cardR, backgroundColor: t.surface, border: `${px(1)} solid ${t.border}` }}>
                <span className="shrink-0 flex flex-col items-center justify-center" style={{ width: px(64), height: px(72), borderRadius: px(Math.min(t.radiusCard, 14)), backgroundColor: t.brandSubtle, color: t.brand }}>
                  <span className="font-bold" style={{ ...heading, fontSize: px(26), lineHeight: 1 }}>{e.day}</span>
                  <span className="font-semibold uppercase" style={{ fontSize: px(12), letterSpacing: px(1) }}>{e.month}</span>
                </span>
                <span className="flex flex-col min-w-0" style={{ gap: px(6) }}>
                  <span className="self-start rounded-full font-medium" style={{ fontSize: px(12), padding: `${px(2)} ${px(10)}`, backgroundColor: t.accentSubtle, color: t.accent }}>{e.type}</span>
                  <span className="font-bold" style={{ ...heading, fontSize: px(20), lineHeight: 1.25 }}>{e.title}</span>
                  <span className="font-medium" style={{ fontSize: px(14), color: t.accent }}>{e.when}</span>
                  <span className="flex items-center truncate" style={{ gap: px(6), fontSize: px(14), color: t.textMuted }}><Glyph src="/icons/events/location.svg" size={16} />{e.venue}</span>
                </span>
              </span>
            ))}
          </span>
        </Section>
      )}

      {/* Donation campaign */}
      {sections.donate && (
        <Section t={t} eyebrow="Donation campaign" title="Support your masjid">
          <span className="flex items-center" style={{ gap: px(48), padding: px(40), borderRadius: cardR, backgroundColor: t.surface, border: `${px(1)} solid ${t.border}` }}>
            <span className="flex-1 min-w-0 flex flex-col" style={{ gap: px(12) }}>
              <span className="font-bold" style={{ ...heading, fontSize: px(32), lineHeight: 1.2 }}>{c.campaign.title}</span>
              <span style={{ fontSize: px(16), lineHeight: 1.55, color: t.textMuted }}>{clip(c.campaign.text, 180)}</span>
              <span className="flex" style={{ gap: px(12), paddingTop: px(8) }}>
                <span className="font-semibold" style={{ ...button(t.brand, t.onBrand), fontSize: px(16), padding: `${px(14)} ${px(26)}` }}>Donate now</span>
                <span className="font-semibold" style={{ ...button('transparent', t.text, t.border), fontSize: px(16), padding: `${px(14)} ${px(26)}` }}>Learn more</span>
              </span>
            </span>
            <span className="flex flex-col shrink-0" style={{ width: px(420), gap: px(12) }}>
              <span className="flex items-baseline justify-between">
                <span className="font-bold" style={{ ...heading, fontSize: px(36), color: t.brand }}>{c.campaign.raised} <span style={{ fontSize: px(16), fontWeight: 500, color: t.textMuted }}>raised</span></span>
                <span className="font-semibold" style={{ fontSize: px(16), color: t.accent }}>{c.campaign.percent}%</span>
              </span>
              <span className="rounded-full overflow-hidden" style={{ height: px(10), backgroundColor: t.surfaceAlt }}>
                <span className="block h-full rounded-full" style={{ width: `${c.campaign.percent}%`, backgroundColor: t.brand }} />
              </span>
              <span style={{ fontSize: px(14), color: t.textMuted }}>of {c.campaign.goal} · {c.campaign.donors} donors</span>
            </span>
          </span>
        </Section>
      )}

      {/* Latest news */}
      {sections.announcements && (
        <Section t={t} eyebrow="Announcements" title="Latest news" link="All news →" alt>
          <span className="grid grid-cols-3" style={{ gap: px(20) }}>
            {c.news.slice(0, 3).map((n) => (
              <span key={n.title + n.date} className="flex flex-col min-w-0" style={{ gap: px(10), padding: px(24), borderRadius: cardR, backgroundColor: t.surface, border: `${px(1)} solid ${t.border}` }}>
                <span className="flex items-center" style={{ gap: px(10), fontSize: px(13) }}>
                  <span className="rounded-full font-medium" style={{ padding: `${px(2)} ${px(10)}`, backgroundColor: t.brandSubtle, color: t.brand }}>{n.tag}</span>
                  <span style={{ color: t.textMuted }}>{n.date}</span>
                </span>
                <span className="font-bold" style={{ ...heading, fontSize: px(20), lineHeight: 1.3 }}>{n.title}</span>
                <span style={{ fontSize: px(15), lineHeight: 1.55, color: t.textMuted }}>{clip(n.text, 120)}</span>
                <span className="font-semibold" style={{ fontSize: px(14), color: t.brand }}>Read more →</span>
              </span>
            ))}
          </span>
        </Section>
      )}

      {/* About */}
      {sections.about && (
        <Section t={t} eyebrow="About us" title={`About ${c.masjidName}`}>
          <span className="flex" style={{ gap: px(48) }}>
            <span className="flex-1" style={{ fontSize: px(17), lineHeight: 1.65, color: t.textMuted }}>{c.about}</span>
            <span className="flex-1 grid grid-cols-2" style={{ gap: px(12) }}>
              {['Wudu area', 'Sisters’ prayer hall', 'Step-free access', 'Car park'].map((f) => (
                <span key={f} className="flex items-center font-medium" style={{ gap: px(10), padding: `${px(14)} ${px(18)}`, borderRadius: px(Math.min(t.radiusCard, 14)), backgroundColor: t.surface, border: `${px(1)} solid ${t.border}`, fontSize: px(15) }}>
                  <span className="rounded-full shrink-0" style={{ width: px(8), height: px(8), backgroundColor: t.accent }} />{f}
                </span>
              ))}
            </span>
          </span>
        </Section>
      )}

      {/* Get the app */}
      <div className="relative flex items-center" style={{ gap: px(48), padding: `${px(56)} ${px(80)}`, backgroundColor: t.brandStrong, color: t.onBrand }}>
        <Pattern colour={t.pattern} opacity={0.06} />
        <span className="relative flex-1 flex flex-col" style={{ gap: px(10) }}>
          <span className="font-bold" style={{ ...heading, fontSize: px(32) }}>Get the {c.masjidName} app</span>
          <span style={{ fontSize: px(16), opacity: 0.8 }}>Prayer times, reminders before each Jama’ah, events and news, on your phone.</span>
          <span className="flex" style={{ gap: px(12), paddingTop: px(8) }}>
            {['App Store', 'Google Play'].map((s) => <span key={s} className="font-semibold" style={{ ...button('#000000', '#ffffff', '#ffffff33'), fontSize: px(14), padding: `${px(12)} ${px(20)}` }}>{s}</span>)}
          </span>
        </span>
        <span className="relative shrink-0 bg-white" style={{ width: px(128), height: px(128), padding: px(10), borderRadius: px(12) }}>
          <PreviewQr />
        </span>
      </div>

      {/* Footer */}
      <div className="flex items-start justify-between" style={{ gap: px(40), padding: `${px(48)} ${px(80)}`, backgroundColor: t.footerBg, color: t.footerText }}>
        <span className="flex flex-col" style={{ gap: px(8) }}>
          <span className="font-bold" style={{ ...heading, fontSize: px(20) }}>{c.masjidName}</span>
          <span style={{ fontSize: px(14), color: t.footerMuted }}>{c.address}</span>
          <span style={{ fontSize: px(14), color: t.footerMuted }}>{c.phone} · {c.email}</span>
        </span>
        <span style={{ fontSize: px(13), color: t.footerMuted }}>© {new Date().getFullYear()} {c.masjidName}</span>
      </div>
    </div>
  );

  if (compact) return <div className="aspect-[16/10] overflow-hidden">{site}</div>;
  return (
    <div className="flex flex-col rounded-[16px] border border-[var(--color-border-default)] bg-[var(--color-bg-canvas)] overflow-hidden">
      <div className="flex items-center gap-[12px] px-[12px] py-[8px] border-b border-[var(--color-border-default)]">
        <span className="flex gap-[6px]" aria-hidden="true">
          {[0, 1, 2].map((i) => <span key={i} className="size-[8px] rounded-full bg-[var(--color-border-strong)]" />)}
        </span>
        <span className="flex-1 min-w-0 px-[12px] py-[4px] rounded-full bg-[var(--color-bg-surface)] font-inter text-[12px] leading-[16px] text-[var(--color-text-secondary)] truncate">{address}</span>
      </div>
      <div className="@container aspect-[16/10] overflow-y-auto overscroll-contain" tabIndex={0} aria-label="Website preview, scroll to see the whole page">{site}</div>
    </div>
  );
}

function clip(text: string, max: number): string {
  const s = text.replace(/\s+/g, ' ').trim();
  return s.length > max ? `${s.slice(0, max - 1).replace(/\s+\S*$/, '')}…` : s;
}

function Section({ t, eyebrow, title, link, alt, children }: { t: SiteTheme; eyebrow: string; title: string; link?: string; alt?: boolean; children: ReactNode }) {
  return (
    <div className="flex flex-col" style={{ gap: px(32), padding: `${px(72)} ${px(80)}`, backgroundColor: alt ? t.surfaceAlt : t.pageBg }}>
      <span className="flex items-end justify-between" style={{ gap: px(24) }}>
        <span className="flex flex-col" style={{ gap: px(8) }}>
          <span className="font-semibold uppercase" style={{ fontSize: px(13), letterSpacing: px(1.3), color: t.accent }}>{eyebrow}</span>
          <span className="font-bold" style={{ fontFamily: headingFont(t), fontSize: px(32), lineHeight: 1.2 }}>{title}</span>
        </span>
        {link && <span className="font-semibold whitespace-nowrap" style={{ fontSize: px(15), color: t.brand }}>{link}</span>}
      </span>
      {children}
    </div>
  );
}

function PrayerCard({ t, row: r, heading, radius }: { t: SiteTheme; row: PreviewRow; heading: CSSProperties; radius: string }) {
  const on = r.next;
  const muted = on ? `${t.onBrand}cc` : t.textMuted;
  return (
    <span
      className="relative flex flex-col min-w-0"
      style={{ gap: px(6), padding: px(20), borderRadius: radius, backgroundColor: on ? t.brand : t.surface, color: on ? t.onBrand : t.text, border: `${px(1)} solid ${on ? t.brand : t.border}`, opacity: r.passed ? 0.55 : 1 }}
    >
      <span className="flex items-center justify-between" style={{ gap: px(6) }}>
        <Glyph src={PRAYER_ICON[r.key]} size={24} style={{ color: on ? t.onBrand : t.accent }} />
        {on
          ? <span className="rounded-full font-semibold" style={{ fontSize: px(12), padding: `${px(2)} ${px(10)}`, backgroundColor: t.brandStrong, color: t.onBrand }}>Next</span>
          : <span style={{ fontFamily: ARABIC, fontSize: px(16), color: muted }}>{r.arabic}</span>}
      </span>
      <span className="flex items-baseline justify-between" style={{ gap: px(6) }}>
        <span className="font-semibold truncate" style={{ fontSize: px(22) }}>{r.label}</span>
        {on && <span style={{ fontFamily: ARABIC, fontSize: px(16), color: muted }}>{r.arabic}</span>}
      </span>
      <span className="font-bold" style={{ ...heading, fontSize: px(32), lineHeight: 1.1 }}>{r.jamaah || r.begins}</span>
      <span style={{ fontSize: px(14), color: muted }}>{r.jamaah ? `Begins ${r.begins}` : 'No Jama’ah'}</span>
    </span>
  );
}
