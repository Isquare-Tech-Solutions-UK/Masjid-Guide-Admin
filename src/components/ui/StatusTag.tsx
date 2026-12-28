export type StatusTone = 'live' | 'draft' | 'upcoming' | 'ongoing' | 'finished' | 'cancelled';

const tones: Record<StatusTone, { bg: string; fg: string }> = {
  live: { bg: 'var(--color-bg-brand-subtle)', fg: 'var(--color-text-brand)' },
  draft: { bg: '#fff7ed', fg: '#b45309' },
  upcoming: { bg: '#eff5ff', fg: '#1d4ed8' },
  ongoing: { bg: '#fdf8ec', fg: '#8f6806' },
  finished: { bg: '#f6f7f9', fg: 'var(--color-text-secondary)' },
  cancelled: { bg: '#fef2f2', fg: 'var(--color-text-danger)' },
};

/**
 * Dot and label (Figma "Status Tag"). Meaning picks the colour: live = brand,
 * draft = amber, upcoming = blue, ongoing = gold, finished = neutral,
 * cancelled = red.
 */
export default function StatusTag({ tone, label }: { tone: StatusTone; label: string }) {
  const { bg, fg } = tones[tone];
  return (
    <span className="inline-flex items-center gap-[6px] px-[10px] py-[3px] rounded-full shrink-0" style={{ background: bg, color: fg }}>
      <span className="size-[6px] rounded-full" style={{ background: fg }} aria-hidden="true" />
      <span className="font-urbanist font-semibold text-[12px] leading-[16px] whitespace-nowrap">{label}</span>
    </span>
  );
}
