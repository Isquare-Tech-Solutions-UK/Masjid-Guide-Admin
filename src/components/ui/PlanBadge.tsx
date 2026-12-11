import { PLAN_LABEL, type Plan } from '@/lib/plans';
import MaskIcon from './MaskIcon';

const tones: Record<Plan, string> = {
  free: 'bg-[var(--color-bg-surface-subtle)] text-[var(--color-text-secondary)]',
  starter: 'bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)]',
  pro: 'bg-[var(--color-bg-gold-subtle)] text-[var(--color-text-gold)]',
};

/** Plan tag for Free / Starter / Pro (Figma "Plan Badge"). With `locked`, it isn't on the masjid's plan. */
export default function PlanBadge({ plan, locked }: { plan: Plan; locked?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-[4px] px-[8px] py-[3px] rounded-full shrink-0 ${tones[plan]}`}>
      {locked && <MaskIcon src="/icons/plans/lock.svg" size={12} />}
      <span className="font-inter font-semibold text-[11px] leading-[16px] whitespace-nowrap">{PLAN_LABEL[plan]}</span>
      {locked && <span className="sr-only">(not on your plan)</span>}
    </span>
  );
}
