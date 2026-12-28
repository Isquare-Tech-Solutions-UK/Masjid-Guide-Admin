import type { ReactNode } from 'react';
import MaskIcon from './MaskIcon';

interface PageHeaderProps {
  /** Small grey line above the title, e.g. the place name. */
  eyebrow?: string;
  title: string;
  subtitle?: ReactNode;
  /** Buttons on the right, bottom-aligned with the text. */
  actions?: ReactNode;
  /** A link back to the parent page, above the eyebrow (e.g. "← App, website & TV"). */
  back?: { label: string; onClick: () => void };
}

/** Admin 2.0 page header (Figma "Page Header"). */
export default function PageHeader({ eyebrow, title, subtitle, actions, back }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-end gap-[24px] w-full">
      <div className="flex-1 min-w-[240px] flex flex-col gap-[4px]">
        {back && (
          <button
            type="button"
            onClick={back.onClick}
            className="self-start mb-[8px] flex items-center gap-[6px] rounded-[6px] font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
          >
            <MaskIcon src="/icons/ui/arrow-left.svg" size={20} />
            {back.label}
          </button>
        )}
        {eyebrow && <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{eyebrow}</p>}
        <h1 className="font-urbanist font-bold text-[24px] leading-[32px] tracking-[-0.25px] text-[var(--color-text-primary)]">{title}</h1>
        {subtitle && <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-[12px]">{actions}</div>}
    </div>
  );
}
