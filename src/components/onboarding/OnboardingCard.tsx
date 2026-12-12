import type { ReactNode } from 'react';

interface OnboardingCardProps {
  /** "STEP 1 OF 4" or "WELCOME TO MASJID GUIDE". */
  eyebrow: string;
  title: string;
  intro: ReactNode;
  children: ReactNode;
  /** Left of the footer, e.g. Back or a note. */
  footerLeft?: ReactNode;
  /** Right of the footer: the actions. */
  footerRight: ReactNode;
}

/** The white card of an onboarding screen (13.02–13.06): heading, body, a divider and the footer. */
export default function OnboardingCard({ eyebrow, title, intro, children, footerLeft, footerRight }: OnboardingCardProps) {
  return (
    <section className="w-full max-w-[760px] flex flex-col gap-[24px] p-[20px] sm:p-[32px] rounded-[16px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] shadow-[0px_2px_10px_0px_rgba(13,26,20,0.06)]">
      <div className="flex flex-col gap-[8px]">
        <p className="font-urbanist font-bold text-[11px] leading-[14px] tracking-[0.8px] uppercase text-[var(--color-text-brand)]">{eyebrow}</p>
        <h1 className="font-urbanist font-bold text-[28px] leading-[34px] tracking-[-0.5px] text-[var(--color-text-primary)]">{title}</h1>
        <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">{intro}</p>
      </div>
      {children}
      <div className="h-px w-full bg-[var(--color-border-default)]" />
      <div className="flex flex-wrap items-center justify-between gap-[12px]">
        <div className="flex items-center">{footerLeft}</div>
        <div className="flex flex-wrap items-center gap-[8px]">{footerRight}</div>
      </div>
    </section>
  );
}
