import type { Campaign } from '@/types';
import ProgressBar from '@/components/ui/ProgressBar';
import StatusTag from '@/components/ui/StatusTag';
import ChannelPills, { channelsOf } from '@/components/events/ChannelPills';
import { CAMPAIGN_TAG, averageGift, count, daysLeft, money, percentRaised, viewOf } from '@/lib/campaign-format';

function Figure({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex-1 min-w-[140px] flex flex-col gap-[2px] px-[14px] py-[12px] rounded-[12px] bg-[var(--color-bg-canvas)]">
      <span className="font-urbanist font-bold text-[20px] leading-[28px] text-[var(--color-text-primary)]">{value}</span>
      <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{label}</span>
    </div>
  );
}

/** Raised against goal with the four key figures (Figma 06.02 top card). */
export default function CampaignSummary({ campaign: c, now }: { campaign: Campaign; now: Date }) {
  const view = viewOf(c);
  const tag = CAMPAIGN_TAG[view];
  const pct = percentRaised(c);
  const left = daysLeft(c, now);
  const last = view === 'active'
    ? { value: left === null ? '—' : String(left), label: left === 1 ? 'day left' : 'days left' }
    : { value: c.feeCoveredPercent != null ? `${c.feeCoveredPercent}%` : '—', label: 'covered the fee' };
  return (
    <div className="flex flex-col gap-[16px] p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
      <div className="flex flex-wrap items-end gap-[12px]">
        <p className="flex items-baseline gap-[8px]">
          <span className="font-urbanist font-bold text-[32px] leading-[40px] tracking-[-0.5px] text-[var(--color-text-primary)]">{money(c.raisedAmount)}</span>
          <span className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">raised of {money(c.goalAmount)}</span>
        </p>
        <span className="flex-1" />
        <div className="flex flex-wrap items-center gap-[8px]">
          <ChannelPills channels={channelsOf(c)} />
          <StatusTag tone={tag.tone} label={tag.label} />
        </div>
      </div>
      <ProgressBar value={Number(c.raisedAmount ?? 0)} max={Number(c.goalAmount)} label={`${pct}% raised`} />
      <div className="flex flex-wrap gap-[12px]">
        <Figure value={`${pct}%`} label="funded" />
        <Figure value={count(c.donorCount)} label="donors" />
        <Figure value={money(averageGift(c))} label="average gift" />
        <Figure value={last.value} label={last.label} />
      </div>
      {c.thankYouMessage && view !== 'active' && (
        <p className="px-[14px] py-[10px] rounded-[12px] bg-[var(--color-bg-brand-subtle)] font-inter text-[13px] leading-[18px] text-[var(--color-text-brand)]">
          Thank-you shown in the app: “{c.thankYouMessage}”
        </p>
      )}
    </div>
  );
}
