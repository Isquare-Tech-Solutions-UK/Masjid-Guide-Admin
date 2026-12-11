'use client';

import { useEffect } from 'react';
import MaskIcon from './MaskIcon';

interface ToastProps {
  message: string | null;
  onDone: () => void;
  /** How long a success message stays, in ms. Errors stay until dismissed or retried. */
  duration?: number;
  /** A button on the toast, e.g. View, Undo or Retry. Pressing it closes the toast. */
  action?: { label: string; onClick: () => void };
  tone?: 'success' | 'error';
}

/**
 * The one admin toast (Figma 12.06 / 12.07): up to 480 wide, one line
 * ("short message · detail"), an action on the right, bottom centre. A
 * success message hides after 5 seconds; an error stays until dismissed.
 */
export default function Toast({ message, onDone, duration = 5000, action, tone = 'success' }: ToastProps) {
  const error = tone === 'error';
  useEffect(() => {
    if (!message || error) return;
    const t = setTimeout(onDone, duration);
    return () => clearTimeout(t);
  }, [message, duration, onDone, error]);

  if (!message) return null;
  return (
    <div
      role={error ? 'alert' : 'status'}
      className="fixed z-[60] bottom-[24px] left-1/2 -translate-x-1/2 w-max max-w-[min(480px,calc(100vw-32px))] flex items-center gap-[10px] px-[16px] py-[12px] rounded-[12px] bg-[var(--color-text-primary)] text-white shadow-lg"
    >
      <MaskIcon
        src={error ? '/icons/line/danger.svg' : '/icons/line/tick-circle.svg'}
        size={20}
        className={`shrink-0 ${error ? 'text-[#ff8a8a]' : 'text-[var(--color-chart-4)]'}`}
      />
      <p className="flex-1 min-w-0 font-inter text-[14px] leading-[20px]">{message}</p>
      {action && (
        <button
          type="button"
          onClick={() => { action.onClick(); onDone(); }}
          className="ml-[6px] shrink-0 font-inter font-semibold text-[14px] leading-[20px] text-[var(--color-chart-4)] hover:underline"
        >
          {action.label}
        </button>
      )}
      {error && (
        <button type="button" onClick={onDone} aria-label="Dismiss" className="shrink-0 size-[24px] flex items-center justify-center rounded-full hover:bg-white/10">
          <MaskIcon src="/icons/ui/close.svg" size={16} />
        </button>
      )}
    </div>
  );
}
