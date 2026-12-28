import type { TvTheme } from '@/lib/tv-themes';

/** A theme's two colours as overlapping dots (Figma "Screen colours"). */
export default function ThemeDots({ theme }: { theme: TvTheme }) {
  return (
    <span className="flex shrink-0" aria-hidden="true">
      <span className="size-[20px] rounded-full border border-[var(--color-border-default)]" style={{ backgroundColor: theme.bg }} />
      <span className="size-[20px] rounded-full -ml-[6px] border border-[var(--color-bg-surface)]" style={{ backgroundColor: theme.accent }} />
    </span>
  );
}
