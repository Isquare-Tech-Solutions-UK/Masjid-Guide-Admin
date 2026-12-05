'use client';

import { useId } from 'react';
import Badge from '@/components/ui/Badge';
import WebButton, { WebLinkButton } from '@/components/ui/WebButton';
import WebField from '@/components/ui/WebField';
import MaskIcon from '@/components/ui/MaskIcon';
import { APP_BADGE, APP_NAME_MAX, SETUP_CALL_URL, appSummary } from '@/lib/channels';
import type { ChannelsApp } from '@/types/channels';
import BrandSwatches from './BrandSwatches';
import AppIcon from './AppIcon';

interface MobileAppCardProps {
  app: ChannelsApp;
  logoUrl?: string | null;
  name: string;
  colour: string;
  onName: (name: string) => void;
  onColour: (colour: string) => void;
  onSave: () => void;
  saving: boolean;
  dirty: boolean;
  nameError?: string;
  saveError?: string;
  onShare: () => void;
  onCopyLinks: () => void;
  linksCopied: boolean;
}

/** The Mobile app card (Figma 09.01/09.02): status, share actions, app name, brand colour and the icon preview. */
export default function MobileAppCard({
  app, logoUrl, name, colour, onName, onColour, onSave, saving, dirty, nameError, saveError, onShare, onCopyLinks, linksCopied,
}: MobileAppCardProps) {
  const colourLabel = useId();
  const badge = APP_BADGE[app.status];
  const shown = name.trim() || app.name;

  return (
    <section className="flex flex-col gap-[20px] p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
      <div className="flex flex-wrap items-center gap-[16px]">
        <span className="p-[12px] rounded-[12px] bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)]">
          <MaskIcon src="/icons/access/mobile.svg" size={24} />
        </span>
        <div className="flex-[1_1_320px] min-w-0 flex flex-col gap-[4px]">
          <div className="flex flex-wrap items-center gap-[8px]">
            <h2 className="font-urbanist font-semibold text-[20px] leading-[28px] text-[var(--color-text-primary)]">Mobile app</h2>
            <Badge label={badge.label} tone={badge.tone} />
          </div>
          <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">{appSummary(app)}</p>
        </div>
        <div className="flex flex-wrap gap-[8px]">
          {app.status === 'not_started' ? (
            <WebLinkButton href={SETUP_CALL_URL} external size="sm">Book a set-up call</WebLinkButton>
          ) : (
            <>
              <WebButton variant="secondary" size="sm" onClick={onShare}>Get QR code</WebButton>
              <WebButton variant="secondary" size="sm" onClick={onCopyLinks} aria-live="polite">{linksCopied ? 'Copied' : 'Copy store links'}</WebButton>
            </>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-start gap-[24px]">
        <div className="flex-[1_1_360px] min-w-0 flex flex-col items-start gap-[16px]">
          <WebField
            label="App name"
            value={name}
            maxLength={APP_NAME_MAX}
            onChange={(e) => onName(e.target.value)}
            helper="Shown under the icon on people’s phones"
            error={nameError}
          />
          <div className="flex flex-col gap-[6px]">
            <p id={colourLabel} className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-primary)]">Brand colour</p>
            <div className="py-[4px] px-[4px]"><BrandSwatches value={colour} onChange={onColour} labelId={colourLabel} /></div>
            <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">Applies to buttons, highlights and the current-prayer row.</p>
          </div>
          {saveError && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{saveError}</p>}
          <WebButton size="sm" onClick={onSave} isLoading={saving} disabled={!dirty}>Save</WebButton>
        </div>
        <div className="flex-[0_1_220px] min-w-[180px] flex flex-col items-center gap-[8px] p-[16px] rounded-[16px] bg-[var(--color-bg-canvas)]">
          <AppIcon colour={colour} logoUrl={logoUrl} />
          <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-primary)] text-center break-words max-w-full">{shown}</p>
          <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">Icon preview</p>
        </div>
      </div>
    </section>
  );
}
