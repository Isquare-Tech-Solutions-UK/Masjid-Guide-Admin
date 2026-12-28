import type { ReactNode } from 'react';

/** A numbered set-up step (Figma 09.06): a green number, a title and a grey line, then its content. */
export default function StepCard({ step, title, subtitle, children }: { step: number; title: string; subtitle: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-[16px] p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
      <div className="flex items-start gap-[12px]">
        <span className="size-[28px] shrink-0 mt-[4px] rounded-full bg-[var(--color-bg-brand)] flex items-center justify-center font-inter font-semibold text-[12px] text-white">{step}</span>
        <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
          <h2 className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">{title}</h2>
          <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-tertiary)]">{subtitle}</p>
        </div>
      </div>
      {children}
    </section>
  );
}
