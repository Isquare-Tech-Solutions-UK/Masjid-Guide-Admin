'use client';

import { useState } from 'react';
import WebModal from '@/components/ui/WebModal';
import WebButton from '@/components/ui/WebButton';
import { PLAN_LABEL, PLAN_PHONE, PLAN_PHONE_URL, lookAllowed, lookPlan, themesOnPlan, type Plan } from '@/lib/plans';
import { usePlanCatalogue } from '@/lib/plan-catalogue';
import MaskIcon from '@/components/ui/MaskIcon';
import { SITE_THEMES, siteTheme, type SiteTheme } from '@/lib/site-themes';
import type { PreviewContent } from '@/lib/preview-content';
import type { WebsiteSections } from '@/types/channels';
import LookGrid from './LookGrid';
import SitePreview from './SitePreview';

type Filter = 'all' | 'traditional' | 'modern' | 'light' | 'dark';

const FILTERS: { key: Filter; label: string; match: (t: SiteTheme) => boolean }[] = [
  { key: 'all', label: `All ${SITE_THEMES.length}`, match: () => true },
  { key: 'traditional', label: 'Traditional', match: (t) => t.style === 'traditional' },
  { key: 'modern', label: 'Modern', match: (t) => t.style === 'modern' },
  { key: 'light', label: 'Light', match: (t) => t.tone === 'light' },
  { key: 'dark', label: 'Dark', match: (t) => t.tone === 'dark' },
];

interface ChangeLookModalProps {
  current: string;
  preview: { content: PreviewContent; address: string; sections: WebsiteSections };
  onClose: () => void;
  onSave: (look: string) => Promise<void>;
  plan: Plan;
}

/**
 * Change the look (Figma 09.10, 09.28): the ten looks with filters and the plan
 * each comes with, what the picked one changes, and a full-size preview of it.
 * A look that isn't on the masjid's plan can be previewed but not used.
 */
export default function ChangeLookModal({ current, preview, onClose, onSave, plan }: ChangeLookModalProps) {
  usePlanCatalogue();
  const [picked, setPicked] = useState(current);
  const [filter, setFilter] = useState<Filter>('all');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [full, setFull] = useState(false);
  const looks = SITE_THEMES.filter(FILTERS.find((f) => f.key === filter)!.match);
  const chosen = siteTheme(picked);
  const needs = lookPlan(picked);
  const locked = !lookAllowed(plan, picked);
  const lower = (text: string) => (text.charAt(0).toLowerCase() + text.slice(1)).replace(' — ', ', ');

  const save = async () => {
    setBusy(true);
    setError(undefined);
    try {
      await onSave(picked);
    } catch {
      setError('The look couldn’t be changed. Try again.');
      setBusy(false);
    }
  };

  return (
    <WebModal
      isOpen
      onClose={onClose}
      size="xl"
      title="Change the look"
      subtitle={plan === 'pro'
        ? `Pick a theme for ${preview.address}. Your plan: Pro — all 10 themes. Your pages, sections and content stay exactly the same.`
        : `Pick a theme for ${preview.address}. Your plan: ${PLAN_LABEL[plan]} — ${themesOnPlan(plan)}. Themes that aren’t on your plan are locked, but you can preview them.`}
      footerNote={locked ? 'Plans are a draft and may change.' : 'Visitors see the new look straight away. You can switch back any time.'}
      actions={
        <>
          <WebButton variant="ghost" onClick={onClose}>Cancel</WebButton>
          {locked && (
            <a href={PLAN_PHONE_URL} title={`Call ${PLAN_PHONE}`} className="inline-flex items-center justify-center gap-[8px] h-[40px] px-[16px] rounded-[8px] bg-[var(--color-bg-brand-subtle)] font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-brand)] whitespace-nowrap hover:bg-[#dcefe3] transition-colors">
              <MaskIcon src="/icons/line/call.svg" size={16} />
              Call us about {PLAN_LABEL[needs]}
            </a>
          )}
          <WebButton onClick={save} isLoading={busy} disabled={picked === current || locked}>Use this theme</WebButton>
        </>
      }
    >
      {full ? (
        <>
          <div className="flex flex-wrap items-center gap-[12px]">
            <WebButton variant="ghost" size="sm" onClick={() => setFull(false)}>
              <MaskIcon src="/icons/ui/arrow-left.svg" size={16} />
              All themes
            </WebButton>
            <p className="flex-1 min-w-[200px] font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">{chosen.name} — the home page as visitors will see it</p>
          </div>
          <div className="@container rounded-[12px] overflow-hidden border border-[var(--color-border-default)]">
            <SitePreview theme={chosen} {...preview} />
          </div>
        </>
      ) : (
        <>
          <div role="group" aria-label="Filter looks" className="flex flex-wrap gap-[8px]">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                aria-pressed={filter === f.key}
                onClick={() => setFilter(f.key)}
                className={`px-[14px] py-[6px] rounded-full font-inter font-medium text-[14px] leading-[20px] border transition-colors ${filter === f.key ? 'bg-[var(--color-bg-brand)] border-[var(--color-bg-brand)] text-white' : 'border-[var(--color-border-default)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-hover)]'}`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <LookGrid looks={looks} picked={picked} onPick={setPicked} current={current} withDescription preview={preview} plan={plan} />
          <div className="flex flex-wrap items-center gap-[12px] p-[12px] rounded-[12px] bg-[var(--color-bg-canvas)]">
            <p className="flex-[1_1_320px] min-w-0 font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">
              {locked
                ? `${chosen.name} — ${lower(chosen.description)} · included in ${PLAN_LABEL[needs]}. Your plan is ${PLAN_LABEL[plan]}: preview it, or call us if you’d like ${PLAN_LABEL[needs]}.`
                : `${chosen.name} — ${lower(chosen.description)} · headings in ${chosen.font} · prayer times stay large and clear`}
            </p>
            <WebButton variant="ghost" size="sm" onClick={() => setFull(true)}>Preview full site ↗</WebButton>
          </div>
        </>
      )}
      {error && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{error}</p>}
    </WebModal>
  );
}
