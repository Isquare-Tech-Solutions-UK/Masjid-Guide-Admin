'use client';

import { useState } from 'react';
import WebModal from '@/components/ui/WebModal';
import WebButton from '@/components/ui/WebButton';
import Badge from '@/components/ui/Badge';
import PlanBadge from '@/components/ui/PlanBadge';
import { PLAN_LABEL, colourSetsOnPlan, tvThemeAllowed, tvThemePlan, type Plan } from '@/lib/plans';
import { usePlanCatalogue } from '@/lib/plan-catalogue';
import { DEFAULT_TV_THEME, TV_THEMES } from '@/lib/tv-themes';
import type { PreviewContent } from '@/lib/preview-content';
import type { TvDisplay } from '@/types/channels';
import TvPreview from './TvPreview';

interface ScreenColoursModalProps {
  current: string;
  screenNames: string[];
  content: PreviewContent;
  display: TvDisplay;
  onClose: () => void;
  onSave: (theme: string) => Promise<void>;
  plan: Plan;
}

/** Screen colours (Figma 09.18, 09.19): the five themes with a preview of each and the plan each comes with. */
export default function ScreenColoursModal({ current, screenNames, content, display, onClose, onSave, plan }: ScreenColoursModalProps) {
  usePlanCatalogue();
  const [picked, setPicked] = useState(current);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const count = screenNames.length;
  const locked = !tvThemeAllowed(plan, picked);
  const sets = colourSetsOnPlan(plan);

  const save = async () => {
    setBusy(true);
    setError(undefined);
    try {
      await onSave(picked);
    } catch {
      setError('The colours couldn’t be saved. Try again.');
      setBusy(false);
    }
  };

  return (
    <WebModal
      isOpen
      onClose={onClose}
      size="xl"
      title="Screen colours"
      subtitle={`Choose how your masjid’s TV screens look. Your ${PLAN_LABEL[plan]} plan has ${sets}. Prayer times stay large and clear in every colour.`}
      footerNote="Your screens change within 10 seconds — nothing to restart."
      actions={
        <>
          <WebButton variant="ghost" onClick={onClose}>Cancel</WebButton>
          <WebButton onClick={save} isLoading={busy} disabled={picked === current || locked}>Save colours</WebButton>
        </>
      }
    >
      <div role="radiogroup" aria-label="Screen colours" className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-[12px]">
        {TV_THEMES.map((t) => {
          const on = t.key === picked;
          return (
            <button
              key={t.key}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setPicked(t.key)}
              className={`text-left flex flex-col gap-[8px] p-[8px] pb-[12px] rounded-[16px] border transition-colors ${on ? 'border-[1.5px] border-[var(--color-border-brand)] bg-[var(--color-bg-brand-subtle)]' : 'border-[var(--color-border-default)] hover:bg-[var(--color-bg-hover)]'}`}
            >
              <TvPreview compact theme={t} content={content} display={display} />
              <span className="flex items-center gap-[8px] px-[4px]">
                <span className={`size-[18px] shrink-0 rounded-full border-[1.5px] flex items-center justify-center ${on ? 'border-[var(--color-border-brand)]' : 'border-[var(--color-border-strong)]'}`}>
                  {on && <span className="size-[8px] rounded-full bg-[var(--color-bg-brand)]" />}
                </span>
                <span className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">{t.name}</span>
                {t.key === DEFAULT_TV_THEME && <Badge label="Default" tone="neutral" />}
                <PlanBadge plan={tvThemePlan(t.key)} locked={!tvThemeAllowed(plan, t.key)} />
              </span>
              <span className="px-[4px] font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{t.description}{t.key === DEFAULT_TV_THEME ? ' · default' : ''}</span>
            </button>
          );
        })}
      </div>
      <p className="p-[12px] rounded-[12px] bg-[var(--color-bg-info-subtle)] font-inter text-[13px] leading-[18px] text-[var(--color-text-info)]">
        {count === 0
          ? 'Used on every screen you connect. Emergency, Janazah and prayer-time screens keep their own fixed colours.'
          : `Used on ${count === 1 ? 'your screen' : `all ${count} screens`} (${screenNames.join(', ')}). Emergency, Janazah and prayer-time screens keep their own fixed colours.`}
      </p>
      {locked && (
        <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">
          This colour set is included in {PLAN_LABEL[tvThemePlan(picked)]}. You can preview it here; call us if you’d like to change plan.
        </p>
      )}
      {error && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{error}</p>}
    </WebModal>
  );
}
