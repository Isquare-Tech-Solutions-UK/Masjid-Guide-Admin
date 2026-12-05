export type BadgeTone = 'gold' | 'solid' | 'brand' | 'neutral' | 'danger';

const tones: Record<BadgeTone, string> = {
  gold: 'bg-[var(--color-bg-gold-subtle)] text-[var(--color-text-gold)]',
  solid: 'bg-[var(--color-bg-brand)] text-[var(--color-text-on-brand)]',
  brand: 'bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)]',
  neutral: 'bg-[var(--color-bg-surface-subtle)] text-[var(--color-text-secondary)]',
  danger: 'bg-[var(--color-bg-danger-subtle)] text-[var(--color-text-danger)]',
};

/** Small pill label (Figma "Badge"), e.g. "Today" or "Jumu'ah". */
export default function Badge({ label, tone = 'brand' }: { label: string; tone?: BadgeTone }) {
  return (
    <span className={`inline-flex items-center px-[10px] py-[4px] rounded-full font-urbanist font-semibold text-[12px] leading-[16px] whitespace-nowrap shrink-0 ${tones[tone]}`}>
      {label}
    </span>
  );
}
