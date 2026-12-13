import { parseServerTime } from '@/lib/masjid-time';
import type { CSSProperties, ReactNode } from 'react';
import type { TvTheme } from '@/lib/tv-themes';
import { jumuahTvLine, type PreviewContent } from '@/lib/preview-content';
import { countdownText, nightFajr } from '@/lib/tv-preview';
import type { TvDisplay } from '@/types/channels';
import PreviewQr from '@/components/website/PreviewQr';

interface TvPreviewProps {
  theme: TvTheme;
  content: PreviewContent;
  /** What the screens show beside the prayer times; all on when left out. */
  display?: TvDisplay;
  /** Shown instead of everything else, white on red, as every screen shows it. */
  emergency?: { message: string; startedAt?: string } | null;
  /** A smaller frame for the colour picker. */
  compact?: boolean;
}

/** Design pixels of the 1920 × 1080 TV canvas, as container widths. */
const q = (n: number) => `${(n / 19.2).toFixed(3)}cqw`;
const ARABIC = '"Noto Sans Arabic", "Geeza Pro", Tahoma, sans-serif';
const URBANIST = 'var(--font-urbanist), Urbanist, system-ui, sans-serif';
const INTER = 'var(--font-inter), Inter, system-ui, sans-serif';
/** The TV's logo glyph colour (AppColors.primary). */
const PRIMARY = '#077734';

const PRAYER_ICON: Record<string, string> = {
  fajr: '/icons/prayer/fajr.svg', sunrise: '/icons/prayer/sunrise.svg', zuhr: '/icons/prayer/zuhr.svg',
  asr: '/icons/prayer/asr.svg', maghrib: '/icons/prayer/maghrib.svg', isha: '/icons/prayer/isha.svg',
};

function Glyph({ src, size, style }: { src: string; size: number; style?: CSSProperties }) {
  return <span aria-hidden="true" className="mask-icon" style={{ '--icon': `url("${src}")`, width: q(size), height: q(size), ...style } as CSSProperties} />;
}

/**
 * The Masjid TV home screen as the TV app (Masjid-Guide-Screens, Classic
 * layout) draws it on its 1920 × 1080 canvas, in the chosen colours, with the
 * masjid's own name, prayer times, Jumu'ah and the first item of the info
 * panel. Sizes are container widths, so it scales with its column.
 */
export default function TvPreview({ theme: t, content: c, display, emergency, compact }: TvPreviewProps) {
  const frame = `@container ${compact ? 'rounded-[8px] overflow-hidden' : 'rounded-[16px] p-[6px] bg-[#1a1b25]'}`;
  const inner = compact ? '' : 'rounded-[10px]';

  if (emergency) {
    const at = emergency.startedAt ? parseServerTime(emergency.startedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : undefined;
    return (
      <div className={frame}>
        <div className={`aspect-video ${inner} overflow-hidden flex flex-col items-center justify-center text-center text-white`} style={{ backgroundColor: '#a8181b', padding: `${q(80)} ${q(180)}`, gap: q(32), fontFamily: URBANIST }} role="img" aria-label={`Emergency message on the screens: ${emergency.message}`}>
          <span className="rounded-full bg-white flex items-center justify-center" style={{ padding: q(44), color: '#a8181b' }}><Glyph src="/icons/line/danger.svg" size={64} /></span>
          <span className="font-bold" style={{ fontSize: q(24), lineHeight: 1.2, letterSpacing: q(2.4) }}>EMERGENCY</span>
          <span className="font-bold" style={{ fontSize: q(96), lineHeight: 1, letterSpacing: q(-0.96) }}>{emergency.message}</span>
          <span className="rounded-full bg-white font-medium" style={{ marginTop: q(24), padding: `${q(12)} ${q(28)}`, fontSize: q(26), lineHeight: 1.35, color: '#1a1b25', fontFamily: INTER }}>
            From {c.masjidName}{at ? ` · ${at}` : ''} · on every screen
          </span>
        </div>
      </div>
    );
  }

  // Keep the colour picker in daylight so themes remain visible.
  const fajr = !compact && display?.nightMode && c.hasPrayerDay && nightFajr(c.rows, c.clock);
  if (fajr) {
    return (
      <div className={frame}>
        <div className={`aspect-video ${inner} flex flex-col items-center justify-center bg-black text-[#999]`}
          style={{ fontFamily: URBANIST, gap: q(12) }}>
          <span className="font-bold tabular-nums" style={{ fontSize: q(120) }}>{c.clock}</span>
          <span style={{ fontFamily: INTER, fontSize: q(32) }}>Fajr Jama’ah {fajr}</span>
        </div>
      </div>
    );
  }
  const d = display ?? { showAnnouncements: true, showEvents: true, showCampaign: true, nightMode: true };
  // The info panel rotates the newest announcement, the first event and the first appeal, as the screens switch them on.
  const items = [
    d.showAnnouncements && c.news[0] ? 'news' : null,
    d.showEvents && c.events[0] ? 'event' : null,
    d.showCampaign && c.campaigns[0] ? 'campaign' : null,
  ].filter(Boolean) as ('news' | 'event' | 'campaign')[];
  const info = items[0];
  const countdown = c.next.inMinutes <= 5;
  const jumuah = jumuahTvLine(c.jumuahSlots);
  const light = t.key === 'daylight';
  const card: CSSProperties = { backgroundColor: t.surface, border: `${q(2)} solid ${t.border}`, borderRadius: q(28) };
  const label: CSSProperties = { fontFamily: URBANIST, fontWeight: 700, fontSize: q(24), lineHeight: 1.2, letterSpacing: q(2.4), color: t.accent };
  const title: CSSProperties = { fontFamily: URBANIST, fontWeight: 700, fontSize: q(44), lineHeight: 1.2, color: t.text };
  const body: CSSProperties = { fontFamily: INTER, fontWeight: 500, fontSize: q(26), lineHeight: 1.35, color: t.textMuted };
  const tvMask = `url("/icons/preview/tv-pattern-tile.svg") 0 0 / ${q(120)} ${q(120)} repeat`;

  return (
    <div className={frame}>
      <div
        className={`relative aspect-video ${inner} overflow-hidden flex flex-col`}
        style={{ backgroundColor: t.bg, color: t.text, padding: `${q(56)} ${q(80)}`, gap: q(40), fontFamily: URBANIST }}
        aria-hidden="true"
      >
        {/* Star lattice at 5 % in the theme's pattern colour */}
        <span className="absolute inset-0 pointer-events-none" style={{ backgroundColor: t.pattern, opacity: 0.05, WebkitMask: tvMask, mask: tvMask }} />

        {/* Header */}
        <div className="relative flex items-center" style={{ gap: q(24) }}>
          <span className="shrink-0 flex items-center justify-center overflow-hidden bg-white" style={{ width: q(88), height: q(88), borderRadius: q(20), color: PRIMARY }}>
            {c.logoUrl
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={c.logoUrl} alt="" className="size-full object-contain" style={{ padding: q(10) }} />
              : <Glyph src="/icons/islamic/mosque-01.svg" size={40} />}
          </span>
          <span className="flex-1 min-w-0 flex flex-col" style={{ gap: q(2) }}>
            <span className="font-bold truncate" style={{ fontSize: q(44), lineHeight: 1.2 }}>{c.masjidName}</span>
            {c.town && <span className="font-medium truncate" style={{ fontFamily: INTER, fontSize: q(26), lineHeight: 1.35, color: t.textMuted }}>{c.town}</span>}
          </span>
          <span className="shrink-0 flex flex-col items-end" style={{ gap: q(2), marginLeft: q(4) }}>
            <span className="font-semibold" style={{ fontSize: q(44), lineHeight: 1.2 }}>{c.date}</span>
            <span className="font-medium" style={{ fontFamily: INTER, fontSize: q(26), lineHeight: 1.35, color: t.accent }}>{c.hijri}</span>
          </span>
        </div>

        <div className="relative flex-1 min-h-0 flex" style={{ gap: q(80) }}>
          {/* Clock, next Jama'ah and the info panel */}
          <div className="min-w-0 flex flex-col" style={{ flex: 19, gap: q(24) }}>
            <span className="font-bold tabular-nums" style={{ fontSize: q(168), lineHeight: 1, letterSpacing: q(-168 * 0.02) }}>{c.clock}</span>
            <div className="flex flex-col" style={{ ...card, ...(countdown && { backgroundColor: t.accent, borderColor: t.accent }), padding: `${q(36)} ${q(44)} ${q(40)}`, gap: q(4) }}>
              <span style={{ ...label, color: countdown ? t.onAccent : t.accent }}>{c.next.label.toUpperCase()} JAMA’AH IN</span>
              <span className="font-bold" style={{ fontSize: q(countdown ? 160 : 120), lineHeight: 1, color: countdown ? t.onAccent : t.text }}>{countdownText(c.next.inMinutes)}</span>
              <span style={{ ...body, color: countdown ? t.onAccent : t.textMuted, whiteSpace: 'pre' }}>Jama’ah {c.next.jamaah}  ·  Adhan {c.next.begins}</span>
            </div>
            {info && (
              <div className="flex-1 min-h-0 flex flex-col" style={card}>
                <div className="flex-1 min-h-0 flex items-center" style={{ padding: `${q(32)} ${q(36)} ${q(26)}`, gap: q(32) }}>
                  {info === 'news' && (
                    <>
                      <span className="shrink-0 rounded-full flex items-center justify-center" style={{ padding: q(26), backgroundColor: t.accent, color: t.onAccent }}><Glyph src="/icons/line/notification-bing.svg" size={48} /></span>
                      <InfoText label="ANNOUNCEMENT" title={c.news[0].title} body={c.news[0].text} styles={{ label, title, body }} />
                    </>
                  )}
                  {info === 'event' && (
                    <>
                      <span className="shrink-0 flex flex-col items-center" style={{ padding: `${q(10)} ${q(24)}`, borderRadius: q(20), backgroundColor: t.text }}>
                        <span className="font-bold" style={{ fontSize: q(24), lineHeight: 1.2, letterSpacing: q(2.4), color: PRIMARY }}>{c.events[0].weekday}</span>
                        <span className="font-bold" style={{ fontSize: q(64), lineHeight: 1.1, color: t.onHighlight }}>{c.events[0].day}</span>
                        <span className="font-bold" style={{ fontSize: q(24), lineHeight: 1.2, letterSpacing: q(2.4), color: PRIMARY }}>{c.events[0].month}</span>
                      </span>
                      <InfoText label="COMING UP" title={c.events[0].title} body={c.events[0].description} styles={{ label, title, body }} />
                    </>
                  )}
                  {info === 'campaign' && (
                    <>
                      <span className="min-w-0 flex flex-col" style={{ flex: 7 }}>
                        <span style={label}>DONATION APPEAL</span>
                        <span className="line-clamp-2" style={{ ...title, marginTop: q(8) }}>{c.campaigns[0].title}</span>
                        <span className="rounded-full overflow-hidden" style={{ marginTop: q(24), height: q(12), backgroundColor: light ? '#1a1b251a' : '#ffffff26' }}>
                          <span className="block h-full rounded-full" style={{ width: `${c.campaigns[0].percent}%`, backgroundColor: t.accent }} />
                        </span>
                        <span style={{ ...body, marginTop: q(8) }}>{c.campaigns[0].raised} raised of {c.campaigns[0].goal ?? c.campaigns[0].raised}</span>
                      </span>
                      <span className="shrink-0 flex flex-col items-center" style={{ gap: q(10) }}>
                        <span className="block bg-white" style={{ width: q(170), height: q(170), padding: q(12), borderRadius: q(16) }}><PreviewQr /></span>
                        <span className="font-bold" style={{ fontSize: q(24), lineHeight: 1.2, color: t.text }}>Scan to give</span>
                      </span>
                    </>
                  )}
                </div>
                {items.length > 1 && (
                  <span className="flex" style={{ gap: q(12), padding: `0 ${q(34)} ${q(20)}` }}>
                    {items.map((k, i) => <span key={k} className="flex-1 rounded-full" style={{ height: q(6), backgroundColor: i === 0 ? t.accent : t.border }} />)}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Prayer times table */}
          <div className="min-w-0 flex flex-col" style={{ flex: 23, gap: q(12) }}>
            <Columns
              style={{ padding: `0 ${q(40)} 0 ${q(108)}`, fontFamily: INTER, fontWeight: 600, fontSize: q(24), lineHeight: 1.2, letterSpacing: q(2.4), color: t.textMuted }}
              name={<span>PRAYER</span>}
              begins={<span>BEGINS</span>}
              jamaah={<span>JAMA’AH</span>}
            />
            {c.rows.map((r) => {
              const on = r.next;
              const fade = r.passed ? 0.5 : 1;
              const text = on ? t.onHighlight : t.text;
              const muted = on ? t.onHighlightMuted : t.textMuted;
              return (
                <div
                  key={r.key}
                  className="flex-1 min-h-0 flex items-center"
                  style={{
                    padding: `${q(17)} ${q(38)} ${q(17)} ${q(34)}`, gap: q(28), borderRadius: q(20),
                    backgroundColor: on ? t.highlight : r.passed ? 'transparent' : t.surface,
                    border: `${q(2)} solid ${r.passed ? t.border : 'transparent'}`,
                  }}
                >
                  <Glyph src={PRAYER_ICON[r.key]} size={44} style={{ color: on ? t.onHighlightMuted : t.accent, opacity: fade }} />
                  <Columns
                    style={{ flex: 1, minWidth: 0, opacity: fade }}
                    name={
                      <span className="flex items-center justify-between" style={{ gap: q(16) }}>
                        <span className="font-semibold truncate" style={{ fontSize: q(44), lineHeight: 1.2, color: text }}>{r.label}</span>
                        <span dir="rtl" style={{ fontFamily: ARABIC, fontSize: q(36), lineHeight: 1.3, color: muted }}>{r.arabic}</span>
                      </span>
                    }
                    begins={<span className="tabular-nums" style={{ fontFamily: INTER, fontSize: q(40), lineHeight: 1.2, color: muted }}>{r.begins}</span>}
                    jamaah={<span className="font-bold tabular-nums" style={{ fontSize: q(56), lineHeight: 1.1, color: text }}>{r.jamaah || '—'}</span>}
                  />
                </div>
              );
            })}
            {jumuah && <span className="text-center font-medium" style={{ fontFamily: INTER, fontSize: q(26), lineHeight: 1.35, color: t.accent, whiteSpace: 'pre' }}>{jumuah}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

/** The table's three columns, 36 : 17 : 19 with 28 px gaps, as on the TV. */
function Columns({ name, begins, jamaah, style }: { name: ReactNode; begins: ReactNode; jamaah: ReactNode; style?: CSSProperties }) {
  return (
    <div className="flex items-center" style={{ gap: q(28), ...style }}>
      <span className="min-w-0" style={{ flex: 36 }}>{name}</span>
      <span className="min-w-0 text-right" style={{ flex: 17 }}>{begins}</span>
      <span className="min-w-0 text-right" style={{ flex: 19 }}>{jamaah}</span>
    </div>
  );
}

function InfoText({ label, title, body, styles }: { label: string; title: string; body: string; styles: Record<'label' | 'title' | 'body', CSSProperties> }) {
  return (
    <span className="flex-1 min-w-0 flex flex-col" style={{ gap: q(8) }}>
      <span style={styles.label}>{label}</span>
      <span className="line-clamp-2" style={styles.title}>{title}</span>
      {body && <span className="line-clamp-2" style={styles.body}>{body}</span>}
    </span>
  );
}
