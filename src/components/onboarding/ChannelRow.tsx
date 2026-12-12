import type { ReactNode } from 'react';
import IconTile from './IconTile';
import OnboardingChip from './OnboardingChip';

interface ChannelRowProps {
  icon: string;
  title: string;
  chip: { label: string; tone: 'brand' | 'neutral' };
  description: string;
  action?: ReactNode;
}

/** One of Application, Pages and Screens on step 4 (13.06). */
export default function ChannelRow({ icon, title, chip, description, action }: ChannelRowProps) {
  return (
    <li className="flex flex-wrap sm:flex-nowrap items-center gap-[16px] p-[16px] rounded-[12px] border border-[var(--color-border-default)]">
      <IconTile icon={icon} />
      <div className="flex-1 min-w-[200px] flex flex-col gap-[4px]">
        <div className="flex flex-wrap items-center gap-[8px]">
          <h2 className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">{title}</h2>
          <OnboardingChip label={chip.label} tone={chip.tone} />
        </div>
        <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)] break-words">{description}</p>
      </div>
      {action}
    </li>
  );
}
