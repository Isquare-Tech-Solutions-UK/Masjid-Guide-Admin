import type { ReactNode } from 'react';

/** The grey box naming the event in the cancel and delete dialogs. */
export default function EventSummary({ title, meta, badge }: { title: string; meta: string; badge?: ReactNode }) {
  return (
    <div className="flex items-start gap-[12px] px-[16px] py-[12px] rounded-[12px] bg-[var(--color-bg-canvas)]">
      <div className="flex-1 min-w-0 flex flex-col gap-[2px]">
        <span className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">{title}</span>
        <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{meta}</span>
      </div>
      {badge}
    </div>
  );
}
