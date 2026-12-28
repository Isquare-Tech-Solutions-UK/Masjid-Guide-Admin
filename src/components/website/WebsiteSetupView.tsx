import WebButton from '@/components/ui/WebButton';
import { SITE_THEMES, siteTheme } from '@/lib/site-themes';
import { PLAN_LABEL, lookAllowed, lookPlan, themesOnPlan, type Plan } from '@/lib/plans';
import { usePlanCatalogue } from '@/lib/plan-catalogue';
import type { PreviewContent } from '@/lib/preview-content';
import type { WebsiteSections } from '@/types/channels';
import StepCard from './StepCard';
import LookGrid from './LookGrid';
import SectionSwitches from './SectionSwitches';

interface WebsiteSetupViewProps {
  address: string;
  look: string;
  sections: WebsiteSections;
  onLook: (look: string) => void;
  onSections: (s: WebsiteSections) => void;
  onSave: () => void;
  onSwitchOn: () => void;
  saving: boolean;
  switching: boolean;
  dirty: boolean;
  error?: string;
  preview: { content: PreviewContent };
  plan: Plan;
}

/** Website set up (Figma 09.06): the address, a look and what shows, then save or switch it on. */
export default function WebsiteSetupView({ address, look, sections, onLook, onSections, onSave, onSwitchOn, saving, switching, dirty, error, preview, plan }: WebsiteSetupViewProps) {
  usePlanCatalogue();
  const needs = lookPlan(look);
  const locked = !lookAllowed(plan, look);
  const onPlan = themesOnPlan(plan);
  return (
    <div className="flex flex-col gap-[16px]">
      <StepCard step={1} title="Your web address" subtitle="Set up for you when your account was created.">
        <div className="flex flex-col gap-[6px]">
          <span className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-primary)]">Web address</span>
          <span className="flex items-center min-h-[40px] px-[12px] rounded-[8px] bg-[var(--color-bg-disabled)] font-inter text-[14px] leading-[20px] text-[var(--color-text-tertiary)] break-all" aria-readonly="true">{address}</span>
          <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">Set up for you. To change it, contact support.</span>
        </div>
      </StepCard>
      <StepCard step={2} title="Pick a look" subtitle={`${onPlan.charAt(0).toUpperCase()}${onPlan.slice(1)} are on your ${PLAN_LABEL[plan]} plan. Each changes colours, corners and heading font — your content stays the same.${plan === 'pro' ? '' : ' Pro themes are shown so you can see them.'}`}>
        <LookGrid looks={SITE_THEMES} picked={look} onPick={onLook} preview={{ ...preview, address, sections }} plan={plan} />
        {locked && (
          <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">
            {siteTheme(look).name} is included in {PLAN_LABEL[needs]}. Your plan is {PLAN_LABEL[plan]}: preview it here, or pick a theme on your plan to switch on.
          </p>
        )}
      </StepCard>
      <StepCard step={3} title="Choose what shows" subtitle="Everything is on by default. Untick anything you don’t want public.">
        <SectionSwitches sections={sections} onChange={onSections} />
      </StepCard>
      {error && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{error}</p>}
      <div className="flex flex-wrap items-center gap-[12px]">
        <WebButton variant="secondary" onClick={onSave} isLoading={saving} disabled={!dirty || switching || locked}>Save</WebButton>
        <WebButton onClick={onSwitchOn} isLoading={switching} disabled={saving || locked}>Switch on my website</WebButton>
        <span className="font-inter text-[13px] leading-[18px] text-[var(--color-text-tertiary)]">You can change any of this later.</span>
      </div>
    </div>
  );
}
