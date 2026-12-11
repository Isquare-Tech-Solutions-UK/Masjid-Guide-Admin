import type { CSSProperties, ReactNode } from 'react';
import { headingFont, type SiteTheme } from '@/lib/site-themes';
import { jumuahDetail, jumuahShort, type PreviewContent } from '@/lib/preview-content';
import { countdownText, type PreviewRow } from '@/lib/tv-preview';
import type { WebsiteSections } from '@/types/channels';

interface SitePreviewProps {
  theme: SiteTheme;
  content: PreviewContent;
  /** The website's address, shown in the browser bar. */
  address: string;
  sections: WebsiteSections;
  /** A thumbnail for the look picker: no browser bar, the top of the home page only. */
  compact?: boolean;
}

/** Design pixels of the 1440 px wide website, as container widths. */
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

/** The website's Rub el Hizb lattice (120 px tiles, 8 % of the pattern colour). */
function Pattern({ colour, opacity = 0.08, style }: { colour: string; opacity?: number; style?: CSSProperties }) {
  const mask = `url("/icons/preview/pattern-tile.svg") 0 0 / ${px(120)} ${px(120)} repeat`;
  return <span aria-hidden="true" className="absolute inset-0 pointer-events-none" style={{ backgroundColor: colour, opacity, WebkitMask: mask, mask, ...style }} />;
}

/**
 * The masjid website's home page as the real site (Masjid-Guide-Pages) draws
 * it at 1440 px, in the chosen look, with the masjid's own content. Sections
 * with nothing to show are left out, as on the real site. Sizes are container
 * widths, so it scales with its column; the full preview scrolls.
 */
export default function SitePreview({ theme: t, content: c, address, sections, compact }: SitePreviewProps) {
  const heading: CSSProperties = { fontFamily: headingFont(t) };
  const r = (n: number) => (n >= 999 ? '999px' : px(n));
  const cardR = r(t.radiusCard);
  const btn = (kind: 'primary' | 'secondary' | 'hero' | 'ghost', size: 'large' | 'medium' = 'large'): CSSProperties => ({
    borderRadius: r(t.radiusButton),
    whiteSpace: 'nowrap',
    ...(size === 'large' ? { padding: `${px(16)} ${px(28)}`, fontSize: px(16), fontWeight: 600 } : { padding: `${px(11)} ${px(20)}`, fontSize: px(14), fontWeight: 500 }),
    ...(kind === 'primary' && { backgroundColor: t.brand, color: t.onBrand }),
    ...(kind === 'secondary' && { backgroundColor: t.surface, color: t.text, border: `${px(1.5)} solid ${t.border}` }),
    ...(kind === 'hero' && { backgroundColor: t.heroAccent, color: t.onHeroAccent }),
    ...(kind === 'ghost' && { color: t.brand }),
  });
  const donate = sections.donate && c.donationsReady;
  const hasApp = c.appStore || c.playStore;
  const links = ['Home', 'Prayer times', sections.events && 'Events', sections.announcements && 'News', sections.about && 'About', 'Contact'].filter(Boolean) as string[];
  const featured = donate ? c.campaigns[0] : undefined;
  const showAbout = sections.about && (!!c.about || c.facilities.length > 0);
  const dateLine = [c.date, c.hijri].filter(Boolean).join(' · ');

  const mark = (size: number) => (
    <span className="shrink-0 flex items-center justify-center overflow-hidden" style={{ width: px(size), height: px(size), borderRadius: px(14), backgroundColor: t.brand, color: t.onBrand }}>
      {c.logoUrl
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={c.logoUrl} alt="" className="size-full object-cover" />
        : <Glyph src="/icons/nav/mosque.svg" size={size * 0.6} />}
    </span>
  );

  const site = (
    <div style={{ backgroundColor: t.pageBg, color: t.text, fontFamily: BODY }} aria-hidden="true">
      {/* Header */}
      <div className="flex items-center justify-between" style={{ height: px(84), gap: px(24), padding: `0 ${px(80)}`, backgroundColor: t.navBg, color: t.navText, borderBottom: `${px(1)} solid ${t.navBorder}` }}>
        <span className="flex items-center min-w-0" style={{ gap: px(12) }}>
          {mark(44)}
          <span className="flex flex-col min-w-0">
            <span className="font-bold truncate" style={{ ...heading, fontSize: px(20), lineHeight: 1.3 }}>{c.masjidName}</span>
            {c.town && <span className="truncate" style={{ fontSize: px(14), lineHeight: 1.5, color: t.textMuted }}>{c.town}</span>}
          </span>
        </span>
        <span className="flex items-center" style={{ gap: px(32) }}>
          {links.map((l, i) => (
            <span key={l} className="flex flex-col items-center font-medium whitespace-nowrap" style={{ gap: px(6), paddingTop: px(10), fontSize: px(16), color: i === 0 ? t.brand : undefined }}>
              {l}
              <span style={{ height: px(3), width: px(24), borderRadius: px(2), backgroundColor: i === 0 ? t.brand : 'transparent' }} />
            </span>
          ))}
        </span>
        <span className="flex items-center" style={{ gap: px(12) }}>
          {hasApp && <span style={btn('secondary', 'medium')}>Get the app</span>}
          {donate && <span style={btn('primary', 'medium')}>Donate</span>}
        </span>
      </div>

      {/* Hero */}
      <div className="relative overflow-hidden" style={{ padding: `${px(88)} ${px(80)} ${px(96)}`, backgroundColor: t.heroBg, color: t.heroText }}>
        <Pattern colour={t.pattern} style={{ bottom: 'auto', height: '70%' }} />
        <div className="relative flex items-center" style={{ gap: px(64) }}>
          <div className="flex-1 min-w-0 flex flex-col" style={{ gap: px(20) }}>
            <span className="font-semibold uppercase" style={{ fontSize: px(13), lineHeight: 1.4, letterSpacing: '0.08em', color: t.heroAccent }}>Assalamu alaikum — welcome to</span>
            <span className="font-bold" style={{ ...heading, fontSize: px(64), lineHeight: 1.08, letterSpacing: '-0.015em' }}>{c.masjidName}</span>
            {c.about && <span className="line-clamp-4" style={{ maxWidth: px(640), fontSize: px(18), lineHeight: 1.6, color: t.heroMuted }}>{c.about}</span>}
            <span className="flex flex-wrap" style={{ gap: px(12) }}>
              <span style={btn('hero')}>Today’s prayer times</span>
              <span style={btn('secondary')}>Plan your visit</span>
            </span>
            {c.address && (
              <span className="flex items-center" style={{ gap: px(8), paddingTop: px(8), fontSize: px(14), lineHeight: 1.5, color: t.heroMuted }}>
                <Glyph src="/icons/events/location.svg" size={18} style={{ color: t.heroAccent }} />{c.address}
              </span>
            )}
          </div>
          <div className="shrink-0 flex flex-col" style={{ width: px(460), gap: px(6), padding: `${px(28)} ${px(32)}`, borderRadius: cardR, backgroundColor: t.heroCard, border: `${px(1)} solid ${t.heroCardBorder}`, color: t.heroCardText }}>
            <span className="flex items-center justify-between">
              <span className="font-semibold uppercase" style={{ fontSize: px(13), lineHeight: 1.4, letterSpacing: '0.08em', color: t.heroCardMuted }}>Next prayer</span>
              <span className="rounded-full font-medium" style={{ padding: `${px(5)} ${px(12)}`, fontSize: px(14), backgroundColor: t.accentSubtle, color: t.accent }}>in {countdownText(c.next.inMinutes)}</span>
            </span>
            <span className="flex items-center" style={{ gap: px(12) }}>
              <span className="font-bold" style={{ ...heading, fontSize: px(44), lineHeight: 1.15, letterSpacing: '-0.01em' }}>{c.next.label}</span>
              <span dir="rtl" className="font-medium" style={{ fontFamily: ARABIC, fontSize: px(22), lineHeight: 1.4, color: t.heroCardMuted }}>{c.next.arabic}</span>
            </span>
            <span className="flex" style={{ gap: px(32), paddingTop: px(6) }}>
              <span className="flex flex-col" style={{ gap: px(2) }}>
                <span style={{ fontSize: px(14), color: t.heroCardMuted }}>Jama’ah</span>
                <span className="font-bold tabular-nums" style={{ ...heading, fontSize: px(56), lineHeight: 1, letterSpacing: '-0.01em' }}>{c.next.jamaah}</span>
              </span>
              {c.next.begins && c.next.begins !== c.next.jamaah && (
                <span className="flex flex-col" style={{ gap: px(2) }}>
                  <span style={{ fontSize: px(14), color: t.heroCardMuted }}>Begins</span>
                  <span className="font-bold tabular-nums" style={{ ...heading, fontSize: px(32), lineHeight: 1.1 }}>{c.next.begins}</span>
                </span>
              )}
            </span>
            <span style={{ height: px(1), margin: `${px(6)} 0`, backgroundColor: t.border }} />
            <span className="font-medium" style={{ fontSize: px(14), lineHeight: 1.5 }}>{dateLine}</span>
            {c.jumuahSlots.length > 0 && <span style={{ fontSize: px(14), lineHeight: 1.5, color: t.heroCardMuted }}>{jumuahShort(c.jumuahSlots)}</span>}
          </div>
        </div>
      </div>

      {/* Today's prayer times and Jumu'ah */}
      <Section t={t}>
        <SectionHeader t={t} overline={`Today · ${c.dayMonth}`} title="Prayer times" link="Full timetable →" />
        <span className="flex" style={{ gap: px(16) }}>
          {c.rows.map((row) => <PrayerCard key={row.key} t={t} row={row} heading={heading} radius={cardR} />)}
        </span>
        {c.jumuahDate && (
          <span className="flex flex-col" style={{ gap: px(4), padding: `${px(20)} ${px(28)}`, borderRadius: cardR, backgroundColor: t.brandSubtle }}>
            <span className="font-semibold" style={{ ...heading, fontSize: px(22), lineHeight: 1.3 }}>Jumu’ah this Friday, {c.jumuahDate}</span>
            <span style={{ fontSize: px(16), lineHeight: 1.6, color: t.textMuted }}>{jumuahDetail(c.jumuahSlots)}</span>
          </span>
        )}
      </Section>

      {sections.events && c.events.length > 0 && (
        <Section t={t} surface>
          <SectionHeader t={t} overline="Coming up" title="Upcoming events" link="See all events →" />
          <span className="grid grid-cols-3" style={{ gap: px(24) }}>
            {c.events.slice(0, 3).map((e) => (
              <span key={e.title + e.when} className="flex flex-col min-w-0 overflow-hidden" style={{ borderRadius: cardR, backgroundColor: t.surface, border: `${px(1)} solid ${t.border}` }}>
                <span className="relative overflow-hidden" style={{ height: px(200), backgroundColor: t.brandSubtle }}>
                  <Pattern colour={t.brand} />
                  <span className="absolute flex flex-col items-center" style={{ left: px(20), top: px(20), padding: `${px(8)} ${px(14)} ${px(10)}`, borderRadius: px(14), backgroundColor: t.surface }}>
                    <span className="font-semibold uppercase" style={{ fontSize: px(13), lineHeight: 1.4, letterSpacing: '0.08em', color: t.brand }}>{e.weekday}</span>
                    <span className="font-bold" style={{ ...heading, fontSize: px(32), lineHeight: 1.1, color: t.text }}>{e.day}</span>
                    <span className="font-semibold uppercase" style={{ fontSize: px(13), lineHeight: 1.4, letterSpacing: '0.08em', color: t.textMuted }}>{e.month}</span>
                  </span>
                  {e.type && <span className="absolute rounded-full font-semibold uppercase" style={{ right: px(16), top: px(16), padding: `${px(6)} ${px(12)}`, fontSize: px(12), letterSpacing: '0.04em', backgroundColor: t.surface, color: t.brand }}>{e.type}</span>}
                </span>
                <span className="flex flex-col" style={{ gap: px(8), padding: `${px(20)} ${px(24)} ${px(24)}` }}>
                  <span className="font-medium" style={{ fontSize: px(14), lineHeight: 1.5, color: t.accent }}>{e.when}</span>
                  <span className="font-semibold" style={{ ...heading, fontSize: px(22), lineHeight: 1.3 }}>{e.title}</span>
                  {e.venue && <span className="flex items-center" style={{ gap: px(6), fontSize: px(14), lineHeight: 1.5, color: t.textMuted }}><Glyph src="/icons/events/location.svg" size={16} />{e.venue}</span>}
                </span>
              </span>
            ))}
          </span>
        </Section>
      )}

      {featured && (
        <Section t={t}>
          <span className="flex overflow-hidden" style={{ borderRadius: cardR, backgroundColor: t.surface, border: `${px(1)} solid ${t.border}` }}>
            <span className="relative shrink-0 flex items-center justify-center overflow-hidden" style={{ width: '40%', minHeight: px(200), backgroundColor: t.accentSubtle, color: t.accent }}>
              <Pattern colour={t.accent} />
              <Glyph src="/icons/access/heart.svg" size={24} style={{ position: 'relative' }} />
            </span>
            <span className="flex-1 flex flex-col justify-center" style={{ gap: px(16), padding: px(56) }}>
              <Overline t={t}>{featured.category}</Overline>
              <span className="font-bold" style={{ ...heading, fontSize: px(44), lineHeight: 1.15, letterSpacing: '-0.01em' }}>{featured.title}</span>
              {featured.description && <span className="line-clamp-3" style={{ fontSize: px(18), lineHeight: 1.6, color: t.textMuted }}>{featured.description}</span>}
              {featured.goal && (
                <span className="rounded-full overflow-hidden" style={{ height: px(12), backgroundColor: t.surfaceAlt }}>
                  <span className="block h-full rounded-full" style={{ width: `${featured.percent}%`, backgroundColor: t.brand }} />
                </span>
              )}
              <span className="flex items-baseline justify-between" style={{ gap: px(8) }}>
                <span className="font-semibold" style={{ ...heading, fontSize: px(22), lineHeight: 1.3 }}>{featured.raised} raised</span>
                {featured.goal && <span style={{ fontSize: px(16), lineHeight: 1.6, color: t.textMuted }}>of {featured.goal} · {featured.percent}%</span>}
              </span>
              <span className="flex items-center" style={{ gap: px(12), paddingTop: px(8) }}>
                <span style={btn('primary')}>Donate to this campaign</span>
                <span style={btn('ghost')}>All campaigns →</span>
              </span>
              <span className="flex items-center" style={{ gap: px(8), fontSize: px(14), lineHeight: 1.5, color: t.textMuted }}>
                <Glyph src="/icons/access/lock.svg" size={20} />Secure payment by card, Apple Pay, Google Pay or PayPal. Goes straight to the masjid.
              </span>
            </span>
          </span>
        </Section>
      )}

      {sections.announcements && c.news.length > 0 && (
        <Section t={t} surface>
          <SectionHeader t={t} overline="From the masjid" title="Latest news" link="All news →" />
          <span className="grid grid-cols-3" style={{ gap: px(24) }}>
            {c.news.slice(0, 3).map((n) => (
              <span key={n.title + n.date} className="flex flex-col min-w-0" style={{ gap: px(12), padding: px(24), borderRadius: cardR, backgroundColor: t.surface, border: `${px(1)} solid ${t.border}` }}>
                <span style={{ fontSize: px(14), lineHeight: 1.5, color: t.textMuted }}>{n.date}</span>
                <span className="font-semibold" style={{ ...heading, fontSize: px(22), lineHeight: 1.3 }}>{n.title}</span>
                <span className="line-clamp-3" style={{ fontSize: px(16), lineHeight: 1.6, color: t.textMuted }}>{n.text}</span>
                <span className="font-medium mt-auto" style={{ padding: `${px(11)} 0`, fontSize: px(14), color: t.brand }}>Read more →</span>
              </span>
            ))}
          </span>
        </Section>
      )}

      {showAbout && (
        <Section t={t} row>
          <span className="flex-1 min-w-0 flex flex-col items-start" style={{ gap: px(16) }}>
            <Overline t={t}>About the masjid</Overline>
            <span className="font-bold" style={{ ...heading, fontSize: px(44), lineHeight: 1.15, letterSpacing: '-0.01em' }}>{c.organisation ? `Run by ${c.organisation}` : c.masjidName}</span>
            {c.about && <span className="line-clamp-6" style={{ fontSize: px(18), lineHeight: 1.6, color: t.textMuted }}>{c.about}</span>}
            <span style={btn('secondary')}>More about us</span>
          </span>
          {c.facilities.length > 0 && (
            <span className="shrink-0 grid grid-cols-2 self-start" style={{ width: px(620), gap: px(16) }}>
              {c.facilities.slice(0, 6).map((f) => (
                <span key={f.label} className="flex items-center" style={{ gap: px(14), padding: `${px(16)} ${px(18)}`, borderRadius: cardR, backgroundColor: t.surface, border: `${px(1)} solid ${t.border}` }}>
                  <span className="shrink-0 flex items-center justify-center" style={{ width: px(44), height: px(44), borderRadius: px(12), backgroundColor: t.brandSubtle, color: t.brand }}>
                    <Glyph src="/icons/events/check.svg" size={22} />
                  </span>
                  <span className="flex flex-col min-w-0" style={{ lineHeight: 1.5 }}>
                    <span className="font-medium" style={{ fontSize: px(16) }}>{f.label}</span>
                    {f.detail && <span style={{ fontSize: px(14), color: t.textMuted }}>{f.detail}</span>}
                  </span>
                </span>
              ))}
            </span>
          )}
        </Section>
      )}

      {hasApp && (
        <Section t={t}>
          <span className="relative flex flex-col overflow-hidden" style={{ gap: px(12), padding: `${px(48)} ${px(56)}`, borderRadius: cardR, backgroundColor: t.brandStrong }}>
            <Pattern colour={t.pattern} />
            <span className="relative"><Overline t={t} colour={t.heroAccent}>Never miss a Jama’ah</Overline></span>
            <span className="relative font-bold" style={{ ...heading, fontSize: px(44), lineHeight: 1.15, letterSpacing: '-0.01em', color: t.onBrand }}>Get the {c.masjidName} app</span>
            <span className="relative" style={{ maxWidth: px(720), fontSize: px(18), lineHeight: 1.6, color: t.onBrand }}>Prayer alerts with the Athan, Jama’ah times, announcements and events — and give in two taps. Free on iPhone and Android.</span>
            <span className="relative flex" style={{ gap: px(12), paddingTop: px(8) }}>
              {c.appStore && <StoreBadge label="Download on the App Store" />}
              {c.playStore && <StoreBadge label="Get it on Google Play" />}
            </span>
          </span>
        </Section>
      )}

      {/* Visit us */}
      <div className="flex" style={{ gap: px(40), padding: `${px(80)} ${px(80)}`, backgroundColor: t.surface }}>
        <span className="relative shrink-0 overflow-hidden" style={{ width: px(760), height: px(400), borderRadius: cardR, backgroundColor: t.surfaceAlt }}>
          <Pattern colour={t.brand} />
          <span className="absolute inset-x-0" style={{ top: '45%', height: px(26), backgroundColor: t.surface }} />
          <span className="absolute inset-x-0" style={{ top: '75%', height: px(14), backgroundColor: t.surface }} />
          <span className="absolute inset-y-0" style={{ left: '16%', width: px(14), backgroundColor: t.surface }} />
          <span className="absolute inset-y-0" style={{ left: '43%', width: px(22), backgroundColor: t.surface }} />
          <span className="absolute flex flex-col items-center" style={{ left: '50%', top: '30%', transform: 'translateX(-50%)', gap: px(6) }}>
            <span className="flex items-center justify-center rounded-full" style={{ width: px(56), height: px(56), backgroundColor: t.brand, color: t.onBrand }}><Glyph src="/icons/events/location.svg" size={28} /></span>
            <span className="rounded-full font-medium whitespace-nowrap" style={{ padding: `${px(6)} ${px(12)}`, fontSize: px(14), backgroundColor: t.surface }}>{c.masjidName}</span>
          </span>
        </span>
        <span className="flex-1 min-w-0 flex flex-col items-start" style={{ gap: px(20) }}>
          <Overline t={t}>Plan your visit</Overline>
          <span className="font-bold" style={{ ...heading, fontSize: px(44), lineHeight: 1.15, letterSpacing: '-0.01em' }}>Visit us</span>
          {[
            c.address && { icon: '/icons/events/location.svg', text: c.address },
            c.phone && { icon: '/icons/access/mobile.svg', text: c.phone },
            c.email && { icon: '/icons/access/sms.svg', text: c.email },
          ].filter(Boolean).map((row) => {
            const { icon, text } = row as { icon: string; text: string };
            return (
              <span key={icon} className="flex items-center font-medium" style={{ gap: px(14), fontSize: px(16), lineHeight: 1.5 }}>
                <span className="shrink-0 flex items-center justify-center" style={{ width: px(40), height: px(40), borderRadius: px(10), backgroundColor: t.brandSubtle, color: t.brand }}><Glyph src={icon} size={20} /></span>
                {text}
              </span>
            );
          })}
          <span className="flex" style={{ gap: px(12) }}>
            <span style={btn('primary')}>Get directions</span>
            <span style={btn('secondary')}>Contact us</span>
          </span>
        </span>
      </div>

      {/* Footer */}
      <div className="flex flex-col" style={{ gap: px(48), padding: `${px(64)} ${px(80)} ${px(32)}`, backgroundColor: t.footerBg, color: t.footerText }}>
        <span className="flex" style={{ gap: px(64) }}>
          <span className="flex-1 flex items-center min-w-0 self-start" style={{ gap: px(12) }}>
            {mark(44)}
            <span className="flex flex-col min-w-0">
              <span className="font-bold truncate" style={{ ...heading, fontSize: px(20), lineHeight: 1.3 }}>{c.masjidName}</span>
              {c.town && <span style={{ fontSize: px(14), color: t.footerMuted }}>{c.town}</span>}
            </span>
          </span>
          <FooterColumn t={t} label="Visit" items={links.filter((l) => l !== 'Home').map((l) => (l === 'About' ? 'About us' : l === 'Contact' ? 'Contact & directions' : l))} />
          {donate && <FooterColumn t={t} label="Give" items={['Donate', ...c.campaigns.slice(0, 4).map((x) => x.title)]} />}
          <span style={{ maxWidth: px(260) }}><FooterColumn t={t} label="Contact" items={[c.address, c.phone, c.email].filter(Boolean) as string[]} /></span>
        </span>
        <span style={{ height: px(1), backgroundColor: t.footerMuted }} />
        <span className="flex justify-between" style={{ fontSize: px(14), lineHeight: 1.5, color: t.footerMuted }}>
          <span>© {new Date().getFullYear()} {c.organisation || c.masjidName}</span>
          <span>Website by Masjid Guide</span>
        </span>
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

function Overline({ t, colour, children }: { t: SiteTheme; colour?: string; children: ReactNode }) {
  return <span className="font-semibold uppercase" style={{ fontSize: px(13), lineHeight: 1.4, letterSpacing: '0.08em', color: colour ?? t.accent }}>{children}</span>;
}

/** A page band: 80 px padding; "surface" bands are the surface colour. */
function Section({ t, surface, row, children }: { t: SiteTheme; surface?: boolean; row?: boolean; children: ReactNode }) {
  return (
    <div style={{ padding: `${px(80)} ${px(80)}`, backgroundColor: surface ? t.surface : t.pageBg }}>
      <div className={`flex ${row ? 'flex-row items-start' : 'flex-col'}`} style={{ gap: row ? px(80) : px(40) }}>{children}</div>
    </div>
  );
}

function SectionHeader({ t, overline, title, link }: { t: SiteTheme; overline?: string; title: string; link?: string }) {
  return (
    <span className="flex items-end justify-between" style={{ gap: px(16) }}>
      <span className="flex flex-col" style={{ gap: px(8) }}>
        {overline && <Overline t={t}>{overline}</Overline>}
        <span className="font-bold" style={{ fontFamily: headingFont(t), fontSize: px(32), lineHeight: 1.2, letterSpacing: '-0.005em' }}>{title}</span>
      </span>
      {link && <span className="font-medium whitespace-nowrap" style={{ padding: `${px(11)} ${px(20)}`, fontSize: px(14), color: t.brand }}>{link}</span>}
    </span>
  );
}

function FooterColumn({ t, label, items }: { t: SiteTheme; label: string; items: string[] }) {
  return (
    <span className="flex flex-col" style={{ gap: px(10) }}>
      <span className="font-semibold uppercase" style={{ fontSize: px(13), lineHeight: 1.4, letterSpacing: '0.08em', color: t.footerText }}>{label}</span>
      {items.map((i) => <span key={i} style={{ fontSize: px(14), lineHeight: 1.5, color: t.footerMuted }}>{i}</span>)}
    </span>
  );
}

function StoreBadge({ label }: { label: string }) {
  return <span className="font-medium text-white bg-black" style={{ padding: `${px(12)} ${px(18)}`, borderRadius: px(12), fontSize: px(14) }}>{label}</span>;
}

function PrayerCard({ t, row: r, heading, radius }: { t: SiteTheme; row: PreviewRow; heading: CSSProperties; radius: string }) {
  const on = r.next;
  const sub = r.jamaah ? (r.begins ? `Begins ${r.begins}` : '') : r.key === 'sunrise' ? 'No Jama’ah' : '';
  return (
    <span
      className="flex-1 min-w-0 flex flex-col"
      style={{
        gap: px(4), padding: `${px(20)} ${px(20)} ${px(22)}`, borderRadius: radius, opacity: r.passed ? 0.55 : 1,
        ...(on ? { backgroundColor: t.brand, color: t.onBrand } : { backgroundColor: t.surface, color: t.text, border: `${px(1)} solid ${t.border}` }),
      }}
    >
      <span className="flex items-center justify-between" style={{ height: px(24) }}>
        <Glyph src={PRAYER_ICON[r.key]} size={24} style={{ color: on ? t.onBrand : t.brand }} />
        {on && <span className="rounded-full font-medium" style={{ padding: `${px(3)} ${px(10)}`, fontSize: px(14), lineHeight: 1.5, backgroundColor: t.brandStrong }}>Next</span>}
      </span>
      <span className="flex items-center justify-between" style={{ gap: px(8), marginTop: px(8) }}>
        <span className="font-semibold truncate" style={{ ...heading, fontSize: px(22), lineHeight: 1.3 }}>{r.label}</span>
        <span dir="rtl" className="font-medium" style={{ fontFamily: ARABIC, fontSize: px(16), lineHeight: 1.4, color: on ? undefined : t.textMuted }}>{r.arabic}</span>
      </span>
      <span className="font-bold tabular-nums" style={{ ...heading, fontSize: px(32), lineHeight: 1.1 }}>{r.jamaah || r.begins}</span>
      <span style={{ fontSize: px(14), lineHeight: 1.5, color: on ? undefined : t.textMuted }}>{sub || ' '}</span>
    </span>
  );
}
