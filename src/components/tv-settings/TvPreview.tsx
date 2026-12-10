import type { CSSProperties } from 'react';
import type { TvTheme } from '@/lib/tv-themes';
import type { PreviewContent } from '@/lib/preview-content';
import { countdownText } from '@/lib/tv-preview';
import type { TvDisplay } from '@/types/channels';
import PreviewQr from '@/components/website/PreviewQr';

interface TvPreviewProps {
  theme: TvTheme;
  content: PreviewContent;
  screenName?: string;
  /** What the screens show beside the prayer times; all on when left out. */
  display?: TvDisplay;
  /** Shown instead of everything else, white on red, as every screen shows it. */
  emergency?: string | null;
  /** A smaller frame for the colour picker. */
  compact?: boolean;
}

/** Design pixels of the 1920 px TV frame, as container widths. */
const q = (n: number) => `${(n / 19.2).toFixed(3)}cqw`;
const ARABIC = '"Noto Sans Arabic", "Geeza Pro", Tahoma, sans-serif';

const PRAYER_ICON: Record<string, string> = {
  fajr: '/icons/home/fajr.svg', sunrise: '/icons/home/sunrise.svg', zuhr: '/icons/home/zuhr.svg',
  asr: '/icons/home/asr.svg', maghrib: '/icons/home/maghrib.svg', isha: '/icons/home/isha.svg',
};

function Glyph({ src, size, style }: { src: string; size: number; style?: CSSProperties }) {
  return <span aria-hidden="true" className="mask-icon" style={{ '--icon': `url("${src}")`, width: q(size), height: q(size), ...style } as CSSProperties} />;
}

/**
 * The Masjid TV screen (Figma 09.16–09.19 "Main hall screen right now", TV
 * Classic layout) in the chosen colours, with the masjid's own name, prayer
 * times, Jumu'ah and appeal. Sizes are container widths of the 1920 px
 * design, so it scales with its column.
 */
export default function TvPreview({ theme: t, content: c, screenName, display, emergency, compact }: TvPreviewProps) {
  const frame = `@container ${compact ? 'rounded-[8px] overflow-hidden' : 'rounded-[16px] p-[6px] bg-[#1a1b25]'}`;
  const inner = compact ? '' : 'rounded-[10px]';
  if (emergency) {
    return (
      <div className={frame}>
        <div className={`aspect-video ${inner} bg-[#c81e1e] flex flex-col items-center justify-center gap-[2cqw] px-[8cqw] text-center`} role="img" aria-label={`Emergency message on the screens: ${emergency}`}>
          <p className="font-urbanist font-bold text-[2.6cqw] tracking-[0.3cqw] text-white">⚠ EMERGENCY</p>
          <p className="font-urbanist font-bold text-[4.6cqw] leading-[1.2] text-white">{emergency}</p>
        </div>
      </div>
    );
  }

  const d = display ?? { showAnnouncements: true, showEvents: true, showCampaign: true, jumuahMode: false };
  const info = d.showCampaign ? 'campaign' : d.showAnnouncements ? 'news' : d.showEvents ? 'event' : null;
  const panels = [d.showCampaign, d.showAnnouncements, d.showEvents].filter(Boolean).length;
  const card: CSSProperties = { backgroundColor: t.surface, border: `${q(2)} solid ${t.border}`, borderRadius: q(28) };
  const label: CSSProperties = { fontSize: q(22), letterSpacing: q(3), color: t.accent };
  const light = t.key === 'daylight';

  return (
    <div className={frame}>
      <div
        className={`relative aspect-video ${inner} overflow-hidden flex flex-col font-urbanist`}
        style={{ backgroundColor: t.bg, color: t.text, padding: `${q(64)} ${q(80)} ${q(48)}`, gap: q(40) }}
        aria-hidden="true"
      >
        {/* Star pattern and shade */}
        <span
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundColor: t.pattern, opacity: light ? 0.07 : 0.06,
            WebkitMask: `url("/icons/preview/pattern-tile.svg") 0 0 / ${q(120)} ${q(120)} repeat`,
            mask: `url("/icons/preview/pattern-tile.svg") 0 0 / ${q(120)} ${q(120)} repeat`,
          }}
        />
        <span className="absolute inset-0 pointer-events-none" style={{ background: light ? 'radial-gradient(120% 90% at 30% 10%, rgba(255,255,255,0.6), transparent 60%)' : 'radial-gradient(120% 90% at 30% 0%, rgba(255,255,255,0.08), rgba(0,0,0,0.28) 85%)' }} />

        {/* Header */}
        <div className="relative flex items-start justify-between" style={{ gap: q(32) }}>
          <div className="flex items-center min-w-0" style={{ gap: q(24) }}>
            <span className="shrink-0 flex items-center justify-center overflow-hidden" style={{ width: q(72), height: q(72), borderRadius: q(18), backgroundColor: light ? t.highlight : '#ffffff', color: light ? '#ffffff' : t.bg }}>
              {c.logoUrl
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={c.logoUrl} alt="" className="size-full object-cover" />
                : <Glyph src="/icons/nav/mosque.svg" size={40} />}
            </span>
            <span className="flex flex-col min-w-0">
              <span className="font-bold truncate" style={{ fontSize: q(52), lineHeight: 1.15 }}>{c.masjidName}</span>
              <span className="font-inter truncate" style={{ fontSize: q(26), color: t.textMuted }}>{c.town}{screenName ? ` · ${screenName}` : ''}</span>
            </span>
          </div>
          <div className="flex flex-col items-end shrink-0">
            <span className="font-bold" style={{ fontSize: q(48), lineHeight: 1.2 }}>{c.date}</span>
            <span className="font-inter font-medium" style={{ fontSize: q(26), color: t.accent }}>{c.hijri}</span>
          </div>
        </div>

        <div className="relative flex-1 min-h-0 flex" style={{ gap: q(64) }}>
          {/* Clock, next Jama'ah, info */}
          <div className="flex flex-col min-w-0" style={{ flex: '0 0 40%', gap: q(28) }}>
            <span className="font-bold" style={{ fontSize: q(176), lineHeight: 0.95, letterSpacing: q(-4) }}>{c.clock}</span>
            <div className="flex flex-col" style={{ ...card, padding: `${q(32)} ${q(40)}`, gap: q(10), flex: info ? undefined : 1, justifyContent: 'center' }}>
              <span className="font-bold uppercase" style={label}>{c.next.label} Jama’ah in</span>
              <span className="font-bold" style={{ fontSize: q(96), lineHeight: 1 }}>{countdownText(c.next.inMinutes)}</span>
              <span className="font-inter" style={{ fontSize: q(26), color: t.textMuted }}>Jama’ah {c.next.jamaah} · Adhan {c.next.begins}</span>
            </div>
            {info && (
              <div className="flex-1 min-h-0 flex flex-col" style={{ ...card, padding: `${q(32)} ${q(40)} ${q(24)}`, gap: q(16) }}>
                <div className="flex-1 min-h-0 flex items-center" style={{ gap: q(32) }}>
                  <div className="flex-1 min-w-0 flex flex-col" style={{ gap: q(12) }}>
                    {info === 'campaign' && (
                      <>
                        <span className="font-bold uppercase" style={label}>Donation campaign</span>
                        <span className="font-bold" style={{ fontSize: q(44), lineHeight: 1.15 }}>{c.campaign.title}</span>
                        <span className="rounded-full overflow-hidden" style={{ height: q(12), backgroundColor: light ? '#1a1b251a' : '#ffffff2e' }}>
                          <span className="block h-full rounded-full" style={{ width: `${c.campaign.percent}%`, backgroundColor: t.accent }} />
                        </span>
                        <span className="font-inter" style={{ fontSize: q(26), color: t.textMuted }}>{c.campaign.raised} raised of {c.campaign.goal}</span>
                      </>
                    )}
                    {info === 'news' && (
                      <>
                        <span className="font-bold uppercase" style={label}>Announcement</span>
                        <span className="font-bold" style={{ fontSize: q(44), lineHeight: 1.15 }}>{c.news[0].title}</span>
                        <span className="font-inter line-clamp-2" style={{ fontSize: q(26), lineHeight: 1.4, color: t.textMuted }}>{c.news[0].text}</span>
                      </>
                    )}
                    {info === 'event' && (
                      <>
                        <span className="font-bold uppercase" style={label}>Upcoming event</span>
                        <span className="font-bold" style={{ fontSize: q(44), lineHeight: 1.15 }}>{c.events[0].title}</span>
                        <span className="font-inter" style={{ fontSize: q(26), color: t.textMuted }}>{c.events[0].when} · {c.events[0].venue}</span>
                      </>
                    )}
                  </div>
                  {info === 'campaign' && (
                    <span className="shrink-0 flex flex-col items-center bg-white" style={{ width: q(184), padding: q(14), gap: q(8), borderRadius: q(16) }}>
                      <span className="block w-full aspect-square"><PreviewQr /></span>
                      <span className="font-inter font-medium text-[#1a1b25]" style={{ fontSize: q(20) }}>Scan to give</span>
                    </span>
                  )}
                </div>
                {panels > 1 && (
                  <span className="flex" style={{ gap: q(10) }}>
                    {Array.from({ length: panels }, (_, i) => (
                      <span key={i} className="flex-1 rounded-full" style={{ height: q(6), backgroundColor: i === 0 ? t.accent : (light ? '#1a1b251f' : '#ffffff33') }} />
                    ))}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Prayer table */}
          <div className="flex-1 min-w-0 flex flex-col" style={{ gap: q(14) }}>
            <div className="flex items-center font-inter font-semibold uppercase" style={{ padding: `0 ${q(40)}`, fontSize: q(22), letterSpacing: q(3), color: t.textMuted }}>
              <span className="flex-1">Prayer</span>
              <span className="text-right" style={{ width: '22%' }}>Begins</span>
              <span className="text-right" style={{ width: '22%' }}>Jama’ah</span>
            </div>
            {c.rows.map((r) => {
              const on = r.next;
              const muted = on ? t.onHighlightMuted : t.textMuted;
              return (
                <div
                  key={r.key}
                  className="flex-1 min-h-0 flex items-center"
                  style={{
                    padding: `0 ${q(40)}`, borderRadius: q(24), gap: q(20),
                    ...(on
                      ? { backgroundColor: t.highlight, color: t.onHighlight, boxShadow: `0 ${q(12)} ${q(32)} rgba(0,0,0,0.2)` }
                      : r.passed
                        ? { border: `${q(2)} solid ${t.border}`, opacity: 0.5 }
                        : { backgroundColor: t.surface, border: `${q(2)} solid ${t.border}` }),
                  }}
                >
                  <Glyph src={PRAYER_ICON[r.key]} size={40} style={{ color: on ? t.onHighlight : t.accent }} />
                  <span className="flex-1 min-w-0 flex items-baseline justify-between" style={{ gap: q(16), paddingRight: q(24) }}>
                    <span className="font-semibold truncate" style={{ fontSize: q(46) }}>{r.label}</span>
                    <span style={{ fontFamily: ARABIC, fontSize: q(36), color: muted }}>{r.arabic}</span>
                  </span>
                  <span className="font-inter text-right" style={{ width: '22%', fontSize: q(40), color: muted }}>{r.begins}</span>
                  <span className="font-bold text-right" style={{ width: '22%', fontSize: q(54) }}>{r.jamaah || '—'}</span>
                </div>
              );
            })}
            <span className="font-inter text-center" style={{ fontSize: q(26), color: t.accent, paddingTop: q(4) }}>Jumu’ah this Friday · {c.jumuah}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
