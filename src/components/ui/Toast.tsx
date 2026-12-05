'use client';

import { useEffect } from 'react';
import MaskIcon from './MaskIcon';

interface ToastProps {
  message: string | null;
  onDone: () => void;
  /** How long it stays, in ms. */
  duration?: number;
}

/** A short confirmation at the bottom of the screen that goes away by itself. */
export default function Toast({ message, onDone, duration = 4000 }: ToastProps) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onDone, duration);
    return () => clearTimeout(t);
  }, [message, duration, onDone]);

  if (!message) return null;
  return (
    <div role="status" className="fixed z-[60] bottom-[24px] left-1/2 -translate-x-1/2 flex items-center gap-[10px] px-[16px] py-[12px] rounded-[12px] bg-[var(--color-text-primary)] text-white shadow-lg">
      <MaskIcon src="/icons/ui/tick-circle.svg" size={20} className="text-[var(--color-chart-4)] shrink-0" />
      <p className="font-inter text-[14px] leading-[20px]">{message}</p>
    </div>
  );
}
