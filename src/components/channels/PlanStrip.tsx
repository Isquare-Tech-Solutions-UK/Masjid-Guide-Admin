import PlanBadge from '@/components/ui/PlanBadge';
import { colourSetsOnPlan, hasApp, themesOnPlan, type Plan } from '@/lib/plans';
import { usePlanCatalogue } from '@/lib/plan-catalogue';

/** "Application · Pages: 5 of 10 themes · Screens: all 5 colour sets" */
export function planSummary(plan: Plan): string {
  return [
    hasApp(plan) ? 'Application' : null,
    `Pages: ${themesOnPlan(plan)}`,
    `Screens: ${colourSetsOnPlan(plan)}`,
  ].filter(Boolean).join('  ·  ');
}

/** Your plan, what it gives, and Compare plans (Figma 09.01/09.02 "Plan strip"). */
export default function PlanStrip({ plan, onCompare }: { plan: Plan; onCompare: () => void }) {
  usePlanCatalogue();
  return (
    <section aria-label="Your plan" className="flex flex-wrap items-center gap-x-[16px] gap-y-[8px] px-[20px] py-[14px] rounded-[14px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
      <div className="flex items-center gap-[8px]">
        <span className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">Your plan</span>
        <PlanBadge plan={plan} />
      </div>
      <p className="flex-[1_1_280px] min-w-0 font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)] whitespace-pre-wrap">{planSummary(plan)}</p>
      <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">Plans are a draft and may change</p>
      <button type="button" onClick={onCompare} className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-brand)] hover:underline">Compare plans</button>
    </section>
  );
}
