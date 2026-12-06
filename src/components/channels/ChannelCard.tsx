import type { ReactNode } from 'react';
import Badge, { type BadgeTone } from '@/components/ui/Badge';
import MaskIcon from '@/components/ui/MaskIcon';

export interface ChannelLine {
  text: string;
  /** A problem to fix: red, with the warning icon. */
  warning?: boolean;
}

interface ChannelCardProps {
  icon: string;
  title: string;
  badge: { label: string; tone: BadgeTone };
  summary: string;
  lines: ChannelLine[];
  actions: ReactNode;
}

/** The Website and Masjid TV cards (Figma 09.01/09.02): head, a summary, ticked lines and actions. */
export default function ChannelCard({ icon, title, badge, summary, lines, actions }: ChannelCardProps) {
  return (
    <section className="relative flex-[1_1_360px] min-w-0 flex flex-col items-start gap-[14px] p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] overflow-hidden">
      <MaskIcon src="/icons/access/rub-el-hizb.svg" size={168} className="absolute right-[-24px] top-[-31px] opacity-[0.06] text-[var(--color-text-primary)] pointer-events-none" />
      <div className="relative flex items-center gap-[12px]">
        <span className="p-[12px] rounded-[12px] bg-[var(--color-bg-surface-subtle)] text-[var(--color-icon-secondary)]">
          <MaskIcon src={icon} size={24} />
        </span>
        <div className="flex items-center gap-[8px] flex-wrap">
          <h2 className="font-urbanist font-semibold text-[20px] leading-[28px] text-[var(--color-text-primary)]">{title}</h2>
          <Badge label={badge.label} tone={badge.tone} />
        </div>
      </div>
      <p className="relative font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)] break-words max-w-full">{summary}</p>
      <ul className="relative flex flex-col gap-[14px] w-full">
        {lines.map((line, i) => (
          <li key={i} className="flex items-center gap-[8px]">
            <MaskIcon
              src={line.warning ? '/icons/ui/danger.svg' : '/icons/access/check-16.svg'}
              size={16}
              className={line.warning ? 'text-[var(--color-text-danger)]' : 'text-[var(--color-text-brand)]'}
            />
            <span className={`flex-1 min-w-0 font-inter text-[14px] leading-[20px] ${line.warning ? 'text-[var(--color-text-danger)]' : 'text-[var(--color-text-primary)]'}`}>
              {line.text}
            </span>
          </li>
        ))}
      </ul>
      <div className="relative flex flex-wrap items-start gap-[8px]">{actions}</div>
    </section>
  );
}
