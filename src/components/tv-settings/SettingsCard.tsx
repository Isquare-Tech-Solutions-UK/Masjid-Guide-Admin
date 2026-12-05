import type { ReactNode } from 'react';

/** A white card with a title and a grey line under it (Figma 09.16 cards). */
export default function SettingsCard({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-[16px] p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
      <div className="flex flex-col gap-[4px]">
        <h2 className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">{title}</h2>
        {subtitle && <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}
