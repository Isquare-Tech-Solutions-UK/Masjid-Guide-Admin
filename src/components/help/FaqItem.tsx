'use client';

import { useId, useState } from 'react';
import MaskIcon from '@/components/ui/MaskIcon';
import type { HelpFaq } from '@/lib/help-topics';

/** One question that opens to show its answer. */
export default function FaqItem({ faq, defaultOpen = false }: { faq: HelpFaq; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <li className="border-b border-[var(--color-border-default)] last:border-0">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-[12px] py-[14px] text-left"
      >
        <span className="flex-1 font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">{faq.question}</span>
        <MaskIcon src="/icons/nav/chevron-down.svg" size={16} className={`shrink-0 text-[var(--color-icon-secondary)] transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <p id={id} className="pb-[14px] font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">{faq.answer}</p>
      )}
    </li>
  );
}
