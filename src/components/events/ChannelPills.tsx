import MaskIcon from '@/components/ui/MaskIcon';

export interface Channels {
  app: boolean;
  website: boolean;
  tv: boolean;
}

/** The server treats a missing flag as "shown", so only false hides a channel. */
export function channelsOf(e: { showOnApp?: boolean | null; showOnWebsite?: boolean | null; showOnTv?: boolean | null }): Channels {
  return { app: e.showOnApp !== false, website: e.showOnWebsite !== false, tv: e.showOnTv !== false };
}

const PILLS = [
  { key: 'app', label: 'Mobile app', icon: '/icons/line/mobile.svg' },
  { key: 'website', label: 'Website', icon: '/icons/access/global.svg' },
  { key: 'tv', label: 'Masjid TV', icon: '/icons/line/monitor-mobbile.svg' },
] as const;

/**
 * Figma "Channel Pill" row: where a piece of content shows. Always one line.
 * `compact` (the list tables) shows icons only below 1280 px, so the table's
 * Status and Actions columns keep their room in a narrower window.
 */
export default function ChannelPills({ channels, compact = false }: { channels: Channels; compact?: boolean }) {
  const shown = PILLS.filter((p) => channels[p.key]);
  if (shown.length === 0) {
    return <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">Hidden everywhere</span>;
  }
  return (
    <div className="flex flex-nowrap items-center gap-[6px]">
      {shown.map((p) => (
        <span
          key={p.key}
          title={p.label}
          aria-label={p.label}
          className={`inline-flex items-center gap-[6px] ${compact ? 'px-[7px] xl:px-[10px]' : 'px-[10px]'} py-[3px] rounded-full bg-[var(--color-bg-surface-subtle)] border border-[var(--color-border-default)] text-[var(--color-text-secondary)]`}
        >
          <MaskIcon src={p.icon} size={14} className="shrink-0" />
          <span aria-hidden="true" className={`font-inter text-[12px] leading-[16px] whitespace-nowrap ${compact ? 'hidden xl:inline' : ''}`}>{p.label}</span>
        </span>
      ))}
    </div>
  );
}
