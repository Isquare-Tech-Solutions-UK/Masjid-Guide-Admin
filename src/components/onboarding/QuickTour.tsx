'use client';

import { useEffect, useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import WebButton from '@/components/ui/WebButton';

/** The element the tip points at: the main menu in the top bar. */
export const TOUR_TARGET = 'main-menu';

const TIP_WIDTH = 380;
const MARGIN = 16;

/**
 * 13.09 · Quick tour: Home dimmed, the main menu highlighted, and one tip
 * under it. Got it and Skip tour both close it; it isn't shown again.
 */
export default function QuickTour({ onClose }: { onClose: () => void }) {
  const [rect, setRect] = useState<DOMRect | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const el = document.querySelector(`[data-tour="${TOUR_TARGET}"]`);
      setRect(el ? el.getBoundingClientRect() : null);
    };
    measure();
    window.scrollTo({ top: 0 });
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!rect) return null;

  const vw = window.innerWidth;
  const width = Math.min(TIP_WIDTH, vw - MARGIN * 2);
  const centre = rect.left + rect.width / 2;
  const left = Math.max(MARGIN, Math.min(centre - width / 2, vw - width - MARGIN));
  const top = rect.bottom + 14;

  return createPortal(
    <div className="fixed inset-0 z-[60]">
      {/* Dims everything but the menu, and keeps clicks off the page underneath. */}
      <div
        aria-hidden="true"
        className="fixed rounded-[14px] border-2 border-[var(--color-border-brand)] pointer-events-none"
        style={{
          left: rect.left - 4,
          top: rect.top - 4,
          width: rect.width + 8,
          height: rect.height + 8,
          boxShadow: '0 0 0 9999px rgba(13, 13, 18, 0.5)',
        }}
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-tour-title"
        className="fixed flex flex-col gap-[12px] p-[24px] rounded-[16px] bg-[var(--color-bg-surface)] shadow-[0px_12px_32px_-4px_rgba(0,0,0,0.18)]"
        style={{ left, top, width }}
      >
        <span
          aria-hidden="true"
          className="absolute -top-[6px] size-[12px] rotate-45 bg-[var(--color-bg-surface)]"
          style={{ left: Math.max(16, Math.min(centre - left - 6, width - 28)) }}
        />
        <p className="font-urbanist font-bold text-[11px] leading-[14px] tracking-[0.8px] uppercase text-[var(--color-text-brand)]">Quick tour</p>
        <h2 id="quick-tour-title" className="font-urbanist font-semibold text-[18px] leading-[24px] text-[var(--color-text-primary)]">Your main menu</h2>
        <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">
          Add prayer times, events, announcements and donation campaigns here. Whatever you publish shows on your app, website and TV at once. My Masjid holds your settings.
        </p>
        <div className="flex items-center justify-between gap-[8px]">
          <WebButton variant="ghost" size="sm" onClick={onClose}>Skip tour</WebButton>
          <WebButton autoFocus size="sm" onClick={onClose}>Got it</WebButton>
        </div>
      </section>
    </div>,
    document.body
  );
}
