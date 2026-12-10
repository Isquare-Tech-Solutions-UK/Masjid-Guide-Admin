import type { ReactNode } from 'react';
import Badge from '@/components/ui/Badge';
import MaskIcon from '@/components/ui/MaskIcon';
import WebButton, { WebLinkButton } from '@/components/ui/WebButton';
import { siteTheme } from '@/lib/site-themes';
import { liveLine, sectionsSummary } from '@/lib/website';
import type { ChannelsWebsite } from '@/types/channels';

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
        <WebLinkButton href={`https://${website.address}`} external>Open website ↗</WebLinkButton>
      </div>
    </section>
  );
}

interface ManageCardProps {
  website: ChannelsWebsite;
  onChangeLook: () => void;
  onEditSections: () => void;
  onSwitchOff: () => void;
}

/** Manage (Figma 09.08): change the look, what shows, or switch the website off. */
export function ManageCard({ website, onChangeLook, onEditSections, onSwitchOff }: ManageCardProps) {
  return (
    <section className="flex flex-col px-[24px] py-[20px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
      <h2 className="pb-[12px] border-b border-[var(--color-border-default)] font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">Manage</h2>
      <ManageRow title="Change the look" value={siteTheme(website.look).name} action={<WebButton variant="ghost" size="sm" onClick={onChangeLook}>Change</WebButton>} />
      <ManageRow title="What shows" value={sectionsSummary(website.sections)} action={<WebButton variant="ghost" size="sm" onClick={onEditSections}>Edit</WebButton>} />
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
