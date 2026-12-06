'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import MaskIcon from '@/components/ui/MaskIcon';
import HelpContent from './HelpContent';

/** The Help drawer (Figma 11.02), opened from the top bar on any page. */
export default function HelpPanel({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const raf = requestAnimationFrame(() => setShown(true));
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      setShown(false);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;
  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className={`absolute inset-0 bg-[rgba(13,13,18,0.32)] transition-opacity duration-200 ${shown ? 'opacity-100' : 'opacity-0'}`} onClick={onClose} aria-hidden="true" />
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Help"
        className={`relative h-full w-full max-w-[480px] bg-[var(--color-bg-surface)] flex flex-col shadow-[-4px_0_24px_rgba(13,13,18,0.1)] transition-transform duration-200 ${shown ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <header className="flex items-start gap-[12px] px-[24px] py-[20px] border-b border-[var(--color-border-default)]">
          <div className="flex-1 min-w-0">
            <h2 className="font-urbanist font-semibold text-[20px] leading-[28px] text-[var(--color-text-primary)]">Help</h2>
            <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">Quick answers for running your masjid’s app, website and TV.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="size-[36px] shrink-0 flex items-center justify-center rounded-full text-[var(--color-icon-secondary)] hover:bg-[var(--color-bg-hover)]">
            <MaskIcon src="/icons/ui/close.svg" size={20} />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto p-[24px]">
          <HelpContent />
        </div>
      </section>
    </div>,
    document.body
  );
}
