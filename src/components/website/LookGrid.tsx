import Badge from '@/components/ui/Badge';
import PlanBadge from '@/components/ui/PlanBadge';
import { lookAllowed, lookPlan, type Plan } from '@/lib/plans';
import type { SiteTheme } from '@/lib/site-themes';
import type { PreviewContent } from '@/lib/preview-content';
import type { WebsiteSections } from '@/types/channels';
import SitePreview from './SitePreview';

interface LookGridProps {
  looks: readonly SiteTheme[];
  picked: string;
  onPick: (key: string) => void;
  /** The look the website uses now, marked "Current" (Change the look). */
  current?: string;
  /** Show each look's one-line description under its name. */
  withDescription?: boolean;
  preview: { content: PreviewContent; address: string; sections: WebsiteSections };
  /** The masjid's plan: each look shows the plan it comes with, locked when it isn't on this one. */
  plan: Plan;
}

/** The ten looks as small home-page previews to pick from, each with its plan (Figma 09.06 step 2, 09.10, 09.28). */
export default function LookGrid({ looks, picked, onPick, current, withDescription, preview, plan }: LookGridProps) {
  return (
    <div role="radiogroup" aria-label="Website look" className={`grid gap-[12px] ${withDescription ? 'grid-cols-[repeat(auto-fill,minmax(168px,1fr))]' : 'grid-cols-[repeat(auto-fill,minmax(120px,1fr))]'}`}>
      {looks.map((t) => {
        const on = t.key === picked;
        const needs = lookPlan(t.key);
        const selectedTag = !withDescription && on;
        return (
          <button
            key={t.key}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onPick(t.key)}
            className={`text-left flex flex-col gap-[8px] p-[6px] pb-[10px] rounded-[14px] transition-colors ${on ? 'border-[1.5px] border-[var(--color-border-brand)] bg-[var(--color-bg-brand-subtle)]' : 'border border-[var(--color-border-default)] hover:bg-[var(--color-bg-hover)]'}`}
          >
            <span className="@container block rounded-[8px] overflow-hidden border border-[var(--color-border-default)]">
              <SitePreview compact theme={t} {...preview} />
            </span>
            <span className="flex flex-wrap items-center gap-[6px] px-[4px] min-w-0">
              {withDescription && (
                <span className={`size-[18px] shrink-0 rounded-full border-[1.5px] flex items-center justify-center ${on ? 'border-[var(--color-border-brand)]' : 'border-[var(--color-border-strong)]'}`}>
                  {on && <span className="size-[8px] rounded-full bg-[var(--color-bg-brand)]" />}
                </span>
              )}
              <span className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">{t.name}</span>
              {selectedTag && <Badge label="Selected" tone="solid" />}
              {withDescription && t.key === current && <Badge label="Current" tone="neutral" />}
              {!selectedTag && !(withDescription && t.key === current) && <PlanBadge plan={needs} locked={!lookAllowed(plan, t.key)} />}
            </span>
            {withDescription && <span className="px-[4px] font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{t.description}</span>}
          </button>
        );
      })}
    </div>
  );
}
