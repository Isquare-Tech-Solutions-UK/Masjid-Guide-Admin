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
  { key: 'app', label: 'Mobile app', icon: '/icons/access/mobile.svg' },
  { key: 'website', label: 'Website', icon: '/icons/access/global.svg' },
  { key: 'tv', label: 'Masjid TV', icon: '/icons/access/monitor-mobile.svg' },
] as const;

/** Figma "Channel Pill" row: where a piece of content shows. */
export default function ChannelPills({ channels }: { channels: Channels }) {
  const shown = PILLS.filter((p) => channels[p.key]);
  if (shown.length === 0) {
    return <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">Hidden everywhere</span>;
  }
  return (
    <div className="flex flex-wrap items-center gap-[6px]">
      {shown.map((p) => (
        <span key={p.key} className="inline-flex items-center gap-[6px] px-[10px] py-[3px] rounded-full bg-[var(--color-bg-surface-subtle)] border border-[var(--color-border-default)] text-[var(--color-text-secondary)]">
          <MaskIcon src={p.icon} size={14} className="shrink-0" />
          <span className="font-inter text-[12px] leading-[16px] whitespace-nowrap">{p.label}</span>
        </span>
      ))}
    </div>
  );
}
