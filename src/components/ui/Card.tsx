import type { ReactNode } from 'react';

interface CardProps {
  title?: string;
  subtitle?: ReactNode;
  /** A small button or link on the right of the header. */
  action?: ReactNode;
  children?: ReactNode;
  className?: string;
  /** Gap between header and body; 16 by default, 12 for lists. */
  gap?: 'md' | 'sm';
}

/** Admin 2.0 card: white, radius 20, padding 24, with an optional header row. */
export default function Card({ title, subtitle, action, children, className = '', gap = 'md' }: CardProps) {
  return (
    <section
      className={`flex flex-col ${gap === 'md' ? 'gap-[16px]' : 'gap-[12px]'} p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] min-w-0 ${className}`}
    >
      {(title || action) && (
        <div className="flex items-center gap-[12px] w-full">
          <div className="flex-1 min-w-0 flex flex-col gap-[2px]">
            {title && <h2 className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">{title}</h2>}
            {subtitle && <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
