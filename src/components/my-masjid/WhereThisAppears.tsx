import Badge, { type BadgeTone } from '@/components/ui/Badge';
import MaskIcon from '@/components/ui/MaskIcon';
import { APPLICATION_PLAN, hasPlan, planOf } from '@/lib/plans';
import type { ChannelsOverview } from '@/types/channels';

interface Row {
  label: string;
  icon: string;
  status: string;
  tone: BadgeTone;
}

/** The channels this masjid's plan includes, each with its real state. */
export function channelRows(data: ChannelsOverview): Row[] {
  const rows: Row[] = [];
  if (hasPlan(planOf(data.plan), APPLICATION_PLAN)) {
    const s = data.app.status;
    rows.push({
      label: 'Mobile app',
      icon: '/icons/line/mobile.svg',
      status: s === 'live' ? 'Live' : s === 'in_review' ? 'In review' : 'Not set up',
      tone: s === 'live' ? 'brand' : s === 'in_review' ? 'gold' : 'neutral',
    });
  }
  rows.push({
    label: 'Website',
    icon: '/icons/access/global.svg',
    status: data.website.enabled ? 'Live' : 'Off',
    tone: data.website.enabled ? 'brand' : 'neutral',
  });
  const screens = data.tv.screens.length;
  rows.push({
    label: 'Masjid TV',
    icon: '/icons/line/monitor-mobbile.svg',
    status: screens > 0 ? 'Live' : 'No screens yet',
    tone: screens > 0 ? 'brand' : 'neutral',
  });
  return rows;
}

/** Side card on My Masjid details: where these details show, for the channels on the masjid's plan. */
export default function WhereThisAppears({ channels }: { channels: ChannelsOverview | null }) {
  return (
    <section className="flex flex-col gap-[12px] p-[20px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
      <h2 className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">Where this appears</h2>
      {!channels ? (
        [0, 1].map((i) => <div key={i} className="h-[24px] rounded-full bg-[var(--color-bg-surface-subtle)] animate-pulse" />)
      ) : (
        channelRows(channels).map((c) => (
          <div key={c.label} className="flex items-center gap-[8px]">
            <span className="inline-flex items-center gap-[6px] px-[10px] py-[3px] rounded-full bg-[var(--color-bg-surface-subtle)] border border-[var(--color-border-default)] text-[var(--color-text-secondary)]">
              <MaskIcon src={c.icon} size={14} className="shrink-0" />
              <span className="font-inter text-[12px] leading-[16px] whitespace-nowrap">{c.label}</span>
            </span>
            <span className="flex-1" />
            <Badge label={c.status} tone={c.tone} />
          </div>
        ))
      )}
    </section>
  );
}
