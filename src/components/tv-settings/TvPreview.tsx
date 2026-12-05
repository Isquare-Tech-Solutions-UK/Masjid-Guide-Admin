import type { TvTheme } from '@/lib/tv-themes';
import type { PreviewRow } from '@/lib/tv-preview';
import { countdownText } from '@/lib/tv-preview';

interface TvPreviewProps {
  theme: TvTheme;
  masjidName: string;
  screenName?: string;
  clock: string;
  date: string;
  rows: PreviewRow[];
  next: { label: string; inMinutes: number } | null;
  /** Shown instead of everything else, white on red, as every screen shows it. */
  emergency?: string | null;
  /** A smaller frame for the colour picker. */
  compact?: boolean;
}

/**
 * A scaled-down Masjid TV (Figma "Main hall screen right now"): the Classic
 * layout in the chosen theme. Sizes are in container widths so it scales
 * with its column.
 */
export default function TvPreview({ theme, masjidName, screenName, clock, date, rows, next, emergency, compact }: TvPreviewProps) {
  const frame = `@container ${compact ? 'rounded-[8px] p-0' : 'rounded-[16px] p-[6px] bg-[#1a1b25]'}`;
  if (emergency) {
    return (
      <div className={frame}>
        <div className="aspect-video rounded-[10px] bg-[#c81e1e] flex flex-col items-center justify-center gap-[2cqw] px-[8cqw] text-center" role="img" aria-label={`Emergency message on the screens: ${emergency}`}>
          <p className="font-urbanist font-bold text-[2.6cqw] tracking-[0.3cqw] text-white">⚠ EMERGENCY</p>
          <p className="font-urbanist font-bold text-[4.6cqw] leading-[1.2] text-white">{emergency}</p>
        </div>
      </div>
    );
  }
  return (
    <div className={frame}>
      <div
        className="aspect-video rounded-[10px] overflow-hidden flex gap-[2.5cqw] p-[2.5cqw]"
        style={{ backgroundColor: theme.bg, color: theme.text }}
        aria-hidden="true"
      >
        <div className="flex-[0_0_38%] min-w-0 flex flex-col gap-[1.6cqw]">
          <div className="min-w-0">
            <p className="font-urbanist font-semibold text-[2.4cqw] leading-[1.2] truncate">{masjidName}</p>
            {screenName && <p className="font-inter text-[1.5cqw] truncate" style={{ color: theme.textMuted }}>{screenName}</p>}
          </div>
          <p className="font-urbanist font-bold text-[9cqw] leading-none tracking-[-0.1cqw]">{clock}</p>
          <div className="rounded-[1.2cqw] p-[1.6cqw] flex flex-col gap-[0.6cqw]" style={{ backgroundColor: theme.surface, border: `1px solid ${theme.border}` }}>
            <p className="font-urbanist font-bold text-[1.4cqw] tracking-[0.3cqw] uppercase" style={{ color: theme.accent }}>
              {next ? `${next.label} Jama’ah in` : 'Next Jama’ah'}
            </p>
            <p className="font-urbanist font-bold text-[5cqw] leading-none">{next ? countdownText(next.inMinutes) : 'Tomorrow'}</p>
          </div>
        </div>
        <div className="flex-1 min-w-0 flex flex-col gap-[0.8cqw]">
          <p className="font-inter font-medium text-[1.8cqw] text-right" style={{ color: theme.textMuted }}>{date}</p>
          <div className="flex text-[1.3cqw] font-urbanist font-bold tracking-[0.2cqw] uppercase px-[1.4cqw]" style={{ color: theme.textMuted }}>
            <span className="flex-1">Prayer</span><span className="w-[22%] text-right">Begins</span><span className="w-[22%] text-right">Jama’ah</span>
          </div>
          {(rows.length ? rows : placeholderRows).map((r) => (
            <div
              key={r.label}
              className="flex items-center rounded-[0.8cqw] px-[1.4cqw] py-[0.9cqw] text-[2cqw]"
              style={r.next
                ? { backgroundColor: theme.highlight, color: theme.onHighlight }
                : { backgroundColor: theme.surface, border: `1px solid ${theme.border}` }}
            >
              <span className="flex-1 font-urbanist font-semibold">{r.label}</span>
              <span className="w-[22%] text-right font-inter" style={{ color: r.next ? theme.onHighlightMuted : theme.textMuted }}>{r.begins}</span>
              <span className="w-[22%] text-right font-urbanist font-bold">{r.jamaah}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const placeholderRows: PreviewRow[] = ['Fajr', 'Sunrise', 'Zuhr', 'Asr', 'Maghrib', 'Isha'].map((label) => ({ label, begins: '—', jamaah: '—', next: false }));
