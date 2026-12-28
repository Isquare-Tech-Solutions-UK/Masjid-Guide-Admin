import MaskIcon from '@/components/ui/MaskIcon';

export type PrayerKey = 'fajr' | 'sunrise' | 'zuhr' | 'asr' | 'maghrib' | 'isha';

interface PrayerDayCardProps {
  prayer: PrayerKey;
  label: string;
  /** The big time: Jama'ah, or a dash when there is none (Sunrise). */
  main: string;
  begins: string;
  /** Current = filled brand; next = brand outline (the app's logic). */
  state?: 'current' | 'next' | 'normal';
}

/** One of the six cards in Today's prayer times (Figma "Prayer Day Card"). */
export default function PrayerDayCard({ prayer, label, main, begins, state = 'normal' }: PrayerDayCardProps) {
  const current = state === 'current';
  const next = state === 'next';
  return (
    <div
      className={`flex-1 min-w-[120px] flex flex-col items-center gap-[4px] px-[12px] py-[16px] rounded-[16px]
        ${current ? 'bg-[var(--color-bg-brand)]' : next ? 'bg-[var(--color-bg-brand-subtle)] border-[1.5px] border-[var(--color-border-brand)]' : 'bg-[var(--color-bg-surface)] border border-[var(--color-border-default)]'}`}
      aria-current={current ? 'time' : undefined}
    >
      <MaskIcon src={`/icons/prayer/${prayer}.svg`} size={24} className={current ? 'text-white' : 'text-[var(--color-text-brand)]'} />
      <p className={`font-urbanist font-bold text-[11px] leading-[14px] tracking-[0.8px] uppercase
        ${current ? 'text-[var(--color-text-on-brand-muted)]' : next ? 'text-[var(--color-text-brand)]' : 'text-[var(--color-text-tertiary)]'}`}>
        {label}
      </p>
      <p className={`font-urbanist font-bold text-[28px] leading-[36px] tracking-[-0.25px] ${current ? 'text-white' : 'text-[var(--color-text-primary)]'}`}>
        {main}
      </p>
      <p className={`font-inter text-[12px] leading-[16px]
        ${current ? 'text-[var(--color-text-on-brand-muted)]' : next ? 'text-[var(--color-text-secondary)]' : 'text-[var(--color-text-tertiary)]'}`}>
        Begins {begins}
      </p>
    </div>
  );
}
