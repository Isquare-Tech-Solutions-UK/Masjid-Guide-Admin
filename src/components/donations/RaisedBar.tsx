import ProgressBar from '@/components/ui/ProgressBar';
import { money } from '@/lib/campaign-format';

interface RaisedBarProps {
  raised: number;
  goal: number;
  percent: number;
}

/** "£3,360 of £8,000 · 42%" over a progress bar (06.01 Raised column). */
export default function RaisedBar({ raised, goal, percent }: RaisedBarProps) {
  return (
    <div className="flex flex-col gap-[6px] min-w-[180px]">
      <div className="flex items-baseline gap-[6px]">
        <span className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">{money(raised)}</span>
        <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">of {money(goal)}</span>
        <span className="flex-1" />
        <span className="font-urbanist font-semibold text-[12px] leading-[16px] text-[var(--color-text-brand)]">{percent}%</span>
      </div>
      <ProgressBar value={raised} max={goal} label={`${percent}% raised`} />
    </div>
  );
}
