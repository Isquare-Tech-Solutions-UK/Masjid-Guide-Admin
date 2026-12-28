import Link from 'next/link';
import ProgressBar from '@/components/ui/ProgressBar';

interface CampaignTileProps {
  href: string;
  category: string;
  title: string;
  raised: string;
  goal: string;
  pct: number;
  raisedValue: number;
  goalValue: number;
  footnote: string;
}

/** One live campaign on Home: category, title, raised of goal, progress, time left. */
export default function CampaignTile({ href, category, title, raised, goal, pct, raisedValue, goalValue, footnote }: CampaignTileProps) {
  return (
    <Link href={href} className="flex-1 min-w-[240px] flex flex-col gap-[10px] p-[16px] rounded-[16px] bg-[var(--color-bg-canvas)] hover:ring-1 hover:ring-[var(--color-border-brand)]">
      <p className="font-urbanist font-bold text-[11px] leading-[14px] tracking-[0.8px] uppercase text-[var(--color-text-brand)] truncate">{category}</p>
      <p className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)] truncate">{title}</p>
      <p className="flex items-end gap-[4px]">
        <span className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">{raised}</span>
        <span className="flex-1 font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">of {goal}</span>
        <span className="font-urbanist font-semibold text-[12px] leading-[16px] text-[var(--color-text-brand)]">{pct}%</span>
      </p>
      <ProgressBar value={raisedValue} max={goalValue} label={`${title}: ${pct}% raised`} />
      <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{footnote}</p>
    </Link>
  );
}
