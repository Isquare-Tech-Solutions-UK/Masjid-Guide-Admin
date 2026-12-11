import type { ReactNode } from 'react';
import Badge from '@/components/ui/Badge';
import MaskIcon from '@/components/ui/MaskIcon';
import WebButton, { WebLinkButton } from '@/components/ui/WebButton';
import { siteTheme } from '@/lib/site-themes';
import { liveLine } from '@/lib/website';
import { PLAN_LABEL, themesOnPlan, type Plan } from '@/lib/plans';
import type { ChannelsWebsite, WebsiteSections } from '@/types/channels';
import SectionSwitches from './SectionSwitches';

interface WebsiteHeaderProps {
  website: ChannelsWebsite;
  copied: boolean;
  onCopy: () => void;
}

/** The live website's address, its look and when it was switched on (Figma 09.08 header card). */
export function WebsiteHeader({ website, copied, onCopy }: WebsiteHeaderProps) {
  return (
    <section className="flex flex-wrap items-center gap-[16px] p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
      <span className="size-[48px] shrink-0 rounded-[12px] bg-[var(--color-bg-brand-subtle)] flex items-center justify-center text-[var(--color-text-brand)]">
        <MaskIcon src="/icons/access/global.svg" size={24} />
      </span>
      <div className="flex-[1_1_240px] min-w-0 flex flex-col gap-[4px]">
        <div className="flex flex-wrap items-center gap-[8px]">
          <h2 className="font-urbanist font-semibold text-[20px] leading-[28px] text-[var(--color-text-primary)] break-all">{website.address}</h2>
          <Badge label="Live" tone="brand" />
        </div>
        <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">{liveLine(website)}</p>
      </div>
      <div className="flex flex-wrap gap-[12px]">
        <WebButton variant="secondary" onClick={onCopy}>
          <MaskIcon src="/icons/channels/copy.svg" size={16} />
          {copied ? 'Copied' : 'Copy address'}
        </WebButton>
        <WebLinkButton href={`https://${website.address}`} external>
          <MaskIcon src="/icons/plans/export.svg" size={16} />
          Open website
        </WebLinkButton>
      </div>
    </section>
  );
}

interface ManageCardProps {
  website: ChannelsWebsite;
  plan: Plan;
  onChangeLook: () => void;
  onSwitchOff: () => void;
}

/** Manage (Figma 09.08): change the look or switch the website off. */
export function ManageCard({ website, plan, onChangeLook, onSwitchOff }: ManageCardProps) {
  return (
    <section className="flex flex-col px-[24px] py-[20px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
      <h2 className="pb-[12px] border-b border-[var(--color-border-default)] font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">Manage</h2>
      <ManageRow title="Change the look" value={`${siteTheme(website.look).name} · ${themesOnPlan(plan)} on your ${PLAN_LABEL[plan]} plan`} action={<WebButton variant="ghost" size="sm" onClick={onChangeLook}>Change</WebButton>} />
      <div className="flex flex-wrap items-center gap-[12px] pt-[16px]">
        <p className="flex-[1_1_240px] font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">Switch off the website — it will show “Temporarily unavailable”</p>
        <WebButton variant="danger" size="sm" onClick={onSwitchOff}>Switch off</WebButton>
      </div>
    </section>
  );
}

function ManageRow({ title, value, action }: { title: string; value: string; action: ReactNode }) {
  return (
    <div className="flex items-center gap-[12px] py-[16px] border-b border-[var(--color-border-default)]">
      <div className="flex-1 min-w-0">
        <p className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">{title}</p>
        <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{value}</p>
      </div>
      {action}
    </div>
  );
}

interface SectionsCardProps {
  sections: WebsiteSections;
  onChange: (next: WebsiteSections) => void;
  error?: string;
}

/** What shows on your website (Figma 09.08): the five switches; each one saves straight away. */
export function SectionsCard({ sections, onChange, error }: SectionsCardProps) {
  return (
    <section className="flex flex-col gap-[16px] p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
      <div className="flex flex-col gap-[4px]">
        <h2 className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">What shows on your website</h2>
        <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-tertiary)]">Turn a part off to hide it from your website straight away. Turn it back on any time.</p>
      </div>
      <SectionSwitches sections={sections} onChange={onChange} />
      {error && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{error}</p>}
    </section>
  );
}
