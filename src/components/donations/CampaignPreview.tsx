import type { Campaign } from '@/types';
import PhoneFrame from '@/components/preview/PhoneFrame';
import MaskIcon from '@/components/ui/MaskIcon';
import { count, money, percentRaised } from '@/lib/campaign-format';

export interface PreviewCampaign {
  title: string;
  category: string;
  description: string;
  goal: number;
  raised: number;
  donors: number;
  /** "Starts 1 Nov", "12 days left", "Goal reached" … */
  badge: string | null;
  showRecentDonors: boolean;
}

interface CampaignPreviewProps {
  masjidName: string;
  /** The campaign being written. */
  campaign: PreviewCampaign;
  /** Other live campaigns, shown under it. */
  others: Campaign[];
  raisedSoFar: number | null;
  donationsSoFar: number | null;
  /** Whether publishing sends a push. */
  push: boolean;
}

function Card({ c, highlight }: { c: PreviewCampaign; highlight?: boolean }) {
  const pct = c.goal > 0 ? Math.min(100, Math.floor((c.raised / c.goal) * 100)) : 0;
  return (
    <div className={`flex flex-col gap-[6px] p-[10px] rounded-[12px] bg-[var(--color-bg-surface)] ${highlight ? 'border-[1.5px] border-[var(--color-border-brand)]' : 'border border-[var(--color-border-default)]'}`}>
      <div className="flex items-center justify-between gap-[6px]">
        <span className="flex items-center gap-[4px] min-w-0 font-inter font-semibold text-[7px] leading-[10px] tracking-[0.4px] uppercase text-[var(--color-text-brand)]">
          <span className="size-[4px] rounded-full bg-[var(--color-bg-brand)] shrink-0" aria-hidden="true" />
          <span className="truncate">{c.category || 'Category'}</span>
        </span>
        {c.badge && <span className="shrink-0 px-[5px] py-[1px] rounded-full bg-[var(--color-bg-surface-subtle)] font-inter text-[7px] leading-[10px] text-[var(--color-text-secondary)]">{c.badge}</span>}
      </div>
      <p className="font-urbanist font-semibold text-[11px] leading-[14px] text-[var(--color-text-primary)] line-clamp-2">{c.title || 'Campaign name'}</p>
      <p className="font-inter text-[8px] leading-[11px] text-[var(--color-text-secondary)] line-clamp-2">{c.description || 'Why it matters shows here.'}</p>
      <div className="flex items-baseline gap-[4px]">
        <span className="font-urbanist font-semibold text-[10px] leading-[13px] text-[var(--color-text-primary)]">{money(c.raised)}</span>
        <span className="font-inter text-[7px] leading-[10px] text-[var(--color-text-tertiary)]">raised of {money(c.goal)}</span>
        <span className="flex-1" />
        <span className="font-inter font-medium text-[7px] leading-[10px] text-[var(--color-text-brand)]">{pct}%</span>
      </div>
      <div className="h-[4px] rounded-full bg-[var(--color-bg-brand-muted)] overflow-hidden">
        <div className="h-full rounded-full bg-[var(--color-bg-brand)]" style={{ width: `${pct}%` }} />
      </div>
      <div className="flex items-center justify-between gap-[6px] pt-[2px]">
        <span className="flex items-center gap-[3px] font-inter text-[7px] leading-[10px] text-[var(--color-text-tertiary)]">
          <MaskIcon src="/icons/donations/people.svg" size={9} />
          {c.showRecentDonors ? (c.donors ? `${count(c.donors)} donors` : 'Be the first to give') : 'Donors hidden'}
        </span>
        <span className={`px-[10px] py-[4px] rounded-full font-inter font-medium text-[8px] leading-[10px] ${pct >= 100 ? 'bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)]' : 'bg-[var(--color-bg-brand)] text-[var(--color-text-on-brand)]'}`}>
          {pct >= 100 ? 'View' : 'Donate'}
        </span>
      </div>
    </div>
  );
}

function toPreview(c: Campaign): PreviewCampaign {
  const pct = percentRaised(c);
  return {
    title: c.title,
    category: c.category,
    description: c.description ?? '',
    goal: Number(c.goalAmount),
    raised: Number(c.raisedAmount ?? 0),
    donors: c.donorCount ?? 0,
    badge: pct >= 100 ? 'Goal reached' : null,
    showRecentDonors: c.showRecentDonors !== false,
  };
}

/** The app's Donate tab with the campaign being written on top (Figma 06.03 live preview). */
export default function CampaignPreview({ masjidName, campaign, others, raisedSoFar, donationsSoFar, push }: CampaignPreviewProps) {
  const categories = ['All', ...new Set([campaign.category, ...others.map((o) => o.category)].filter(Boolean))].slice(0, 3);
  return (
    <PhoneFrame
      masjidName={masjidName}
      tab="donate"
      push={push ? { title: `New campaign: ${campaign.title || 'Campaign name'}`, body: 'Tap to give in the app.' } : null}
      noPushNote="No notification until it’s published"
    >
      <div className="flex flex-col gap-[8px] px-[8px] pt-[8px] pb-[8px] overflow-hidden">
        {raisedSoFar !== null && (
          <div className="flex flex-col gap-[2px] px-[10px] py-[8px] rounded-[12px] bg-[var(--color-bg-brand)] text-[var(--color-text-on-brand)]">
            <span className="font-inter text-[8px] leading-[10px] opacity-80">Raised so far</span>
            <span className="font-urbanist font-bold text-[16px] leading-[20px]">{money(raisedSoFar)}</span>
            {donationsSoFar !== null && <span className="font-inter text-[7px] leading-[10px] opacity-80">from {count(donationsSoFar)} donations — thank you</span>}
          </div>
        )}
        <div className="flex gap-[4px] overflow-hidden">
          {categories.map((c, i) => (
            <span key={c} className={`shrink-0 px-[7px] py-[3px] rounded-full font-inter text-[7px] leading-[10px] ${i === 0 ? 'bg-[var(--color-bg-brand)] text-[var(--color-text-on-brand)]' : 'bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] text-[var(--color-text-secondary)]'}`}>{c}</span>
          ))}
        </div>
        <Card c={campaign} highlight />
        {others.slice(0, 2).map((o) => <Card key={o.id} c={toPreview(o)} />)}
      </div>
    </PhoneFrame>
  );
}
