'use client';

import { useRef } from 'react';

const LENGTH = 6;

/** Six boxes for the code the TV shows (Figma 09.17 "Your code"). Typing moves on; pasting fills them all. */
export default function CodeBoxes({ value, onChange, labelId, invalid }: { value: string; onChange: (v: string) => void; labelId: string; invalid?: boolean }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const chars = Array.from({ length: LENGTH }, (_, i) => value[i] ?? '');
  const clean = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '');

  const set = (i: number, raw: string) => {
    const typed = clean(raw);
    if (!typed) return;
    const next = (value.slice(0, i) + typed + value.slice(i + typed.length)).slice(0, LENGTH);
    onChange(next);
    refs.current[Math.min(i + typed.length, LENGTH - 1)]?.focus();
  };

  return (
    <div role="group" aria-labelledby={labelId} className="flex flex-wrap gap-[8px]">
      {chars.map((c, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          value={c}
          inputMode="text"
          autoComplete="one-time-code"
          aria-label={`Character ${i + 1} of ${LENGTH}`}
          aria-invalid={invalid || undefined}
          maxLength={LENGTH}
          onChange={(e) => set(i, e.target.value.slice(c ? 1 : 0) || e.target.value)}
          onPaste={(e) => { e.preventDefault(); set(0, e.clipboardData.getData('text')); }}
          onKeyDown={(e) => {
            if (e.key === 'Backspace') {
              e.preventDefault();
              const at = c ? i : Math.max(0, i - 1);
              onChange((value.slice(0, at) + value.slice(at + 1)).slice(0, LENGTH));
              refs.current[at]?.focus();
            }
            if (e.key === 'ArrowLeft') refs.current[Math.max(0, i - 1)]?.focus();
            if (e.key === 'ArrowRight') refs.current[Math.min(LENGTH - 1, i + 1)]?.focus();
          }}
          className={`size-[56px] text-center rounded-[12px] bg-[var(--color-bg-surface)] font-urbanist font-semibold text-[28px] leading-[36px] text-[var(--color-text-primary)] outline-none focus:border-[1.5px] focus:border-[var(--color-border-brand)] ${invalid ? 'border border-[var(--color-border-danger)]' : 'border border-[var(--color-border-strong)]'}`}
        />
      ))}
    </div>
  );
}
