'use client';

import { useState } from 'react';
import WebModal from '@/components/ui/WebModal';
import WebButton from '@/components/ui/WebButton';
import MaskIcon from '@/components/ui/MaskIcon';
import { SITE_THEMES, siteTheme, type SiteTheme } from '@/lib/site-themes';
import type { PreviewRow } from '@/lib/tv-preview';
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
  preview: { masjidName: string; address: string; sections: WebsiteSections; rows: PreviewRow[]; next: { label: string; inMinutes: number } | null; date: string };
  onClose: () => void;
  onSave: (look: string) => Promise<void>;
}

/** Change the look (Figma 09.10): the ten looks with filters, what the picked one changes, and a full-size preview of it. */
export default function ChangeLookModal({ current, preview, onClose, onSave }: ChangeLookModalProps) {
  const [picked, setPicked] = useState(current);
  const [filter, setFilter] = useState<Filter>('all');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [full, setFull] = useState(false);
  const looks = SITE_THEMES.filter(FILTERS.find((f) => f.key === filter)!.match);
  const chosen = siteTheme(picked);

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
      subtitle={`Pick a theme for ${preview.address}. Your pages, sections and content stay exactly the same.`}
      footerNote="Visitors see the new look straight away. You can switch back any time."
      actions={
        <>
          <WebButton variant="ghost" onClick={onClose}>Cancel</WebButton>
          <WebButton onClick={save} isLoading={busy} disabled={picked === current}>Use this theme</WebButton>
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
          <LookGrid looks={looks} picked={picked} onPick={setPicked} current={current} withDescription preview={preview} />
          <div className="flex flex-wrap items-center gap-[12px] p-[12px] rounded-[12px] bg-[var(--color-bg-canvas)]">
            <p className="flex-[1_1_320px] min-w-0 font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">
              {chosen.name} — {(chosen.description.charAt(0).toLowerCase() + chosen.description.slice(1)).replace(' — ', ', ')} · headings in {chosen.font} · prayer times stay large and clear
            </p>
            <WebButton variant="ghost" size="sm" onClick={() => setFull(true)}>Preview full site</WebButton>
          </div>
        </>
      )}
      {error && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{error}</p>}
    </WebModal>
  );
}
