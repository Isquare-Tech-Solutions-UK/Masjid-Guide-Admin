'use client';

import { useId, useState } from 'react';
import WebButton from '@/components/ui/WebButton';
import MaskIcon from '@/components/ui/MaskIcon';

/** A store link with a Copy button; "Not added yet" with Copy greyed out when there is none (Figma 09.04/09.24). */
export default function LinkRow({ label, url, shown }: { label: string; url: string | null; shown: string }) {
  const id = useId();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      (document.getElementById(id) as HTMLInputElement | null)?.select();
    }
  };
  return (
    <div className="flex items-end gap-[8px] w-full">
      <div className="flex-1 min-w-0 flex flex-col gap-[6px]">
        <label htmlFor={id} className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-primary)]">{label}</label>
        <input
          id={id}
          readOnly
          value={url ? shown : 'Not added yet'}
          onFocus={(e) => e.target.select()}
          className="h-[40px] w-full px-[12px] rounded-[8px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface-subtle)] font-inter text-[14px] leading-[20px] text-[var(--color-text-primary)] outline-none truncate"
        />
      </div>
      <WebButton variant="secondary" disabled={!url} onClick={copy} aria-live="polite"
        className="disabled:bg-[var(--color-bg-disabled)] disabled:text-[var(--color-text-disabled)] disabled:border-transparent">
        <MaskIcon src="/icons/channels/copy.svg" size={16} />
        {copied ? 'Copied' : 'Copy'}
      </WebButton>
    </div>
  );
}
