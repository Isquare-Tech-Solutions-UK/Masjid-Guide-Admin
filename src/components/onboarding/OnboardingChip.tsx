/** A small pill: green for Live / Checked / Ready, grey for Later / Not connected yet. */
export default function OnboardingChip({ label, tone }: { label: string; tone: 'brand' | 'neutral' }) {
  return (
    <span
      className={`inline-flex shrink-0 px-[8px] py-[2px] rounded-full font-inter text-[12px] leading-[16px] whitespace-nowrap ${
        tone === 'brand'
          ? 'bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)]'
          : 'bg-[var(--color-bg-surface-subtle)] text-[var(--color-text-secondary)]'
      }`}
    >
      {label}
    </span>
  );
}
