'use client';

import { useId, useState } from 'react';
import WebButton from '@/components/ui/WebButton';

/** A read-only value with a Copy button (the webhook URL to add in Stripe). */
export default function CopyField({ label, value }: { label: string; value: string }) {
  const id = useId();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      document.getElementById(id)?.focus();
      (document.getElementById(id) as HTMLInputElement | null)?.select();
    }
  };
  return (
    <div className="flex flex-col gap-[6px] w-full min-w-0">
      <label htmlFor={id} className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-primary)]">{label}</label>
      <div className="flex items-center gap-[8px]">
        <input
          id={id}
          readOnly
          value={value}
          onFocus={(e) => e.target.select()}
          className="flex-1 min-w-0 h-[40px] px-[12px] rounded-[8px] bg-[var(--color-bg-disabled)] font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)] outline-none truncate"
        />
        <WebButton variant="secondary" onClick={copy} aria-live="polite">{copied ? 'Copied' : 'Copy'}</WebButton>
      </div>
    </div>
  );
}
