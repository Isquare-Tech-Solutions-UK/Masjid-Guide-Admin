'use client';

import { useId, useRef } from 'react';
import MaskIcon from './MaskIcon';
import { fromIso, shortDate } from '@/lib/prayer-day';

interface DateFieldProps {
  label: string;
  /** YYYY-MM-DD */
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  error?: string;
  /** Show the weekday too: "Fri 9 Oct 2026". */
  weekday?: boolean;
}

/**
 * Admin 2.0 date field (Figma "Web Field", date type): shows "12 Oct 2026"
 * with a calendar icon and opens the browser's date picker.
 */
export default function DateField({ label, value, onChange, min, max, error, weekday }: DateFieldProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const open = () => {
    const el = input.current;
    if (!el) return;
    try { el.showPicker(); } catch { el.focus(); }
  };
  return (
    <div className="flex flex-col gap-[6px] flex-1 min-w-0">
      {label && <label htmlFor={id} className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-primary)]">{label}</label>}
      <div
        onClick={open}
        className={`relative flex items-center gap-[8px] h-[40px] px-[12px] rounded-[8px] bg-[var(--color-bg-surface)] cursor-pointer transition-colors
          ${error ? 'border border-[var(--color-border-danger)]' : 'border border-[var(--color-border-default)] focus-within:border-[1.5px] focus-within:border-[var(--color-border-brand)]'}`}
      >
        <MaskIcon src="/icons/ui/calendar.svg" size={16} className="text-[var(--color-icon-secondary)] shrink-0" />
        <span className="flex-1 min-w-0 font-inter text-[14px] leading-[20px] text-[var(--color-text-primary)]">
          {value ? (weekday ? `${fromIso(value).toLocaleDateString('en-GB', { weekday: 'short' })} ${shortDate(value)}` : shortDate(value)) : 'Choose a date'}
        </span>
        <input
          ref={input}
          id={id}
          type="date"
          aria-label={label ? undefined : "End date"}
          value={value}
          min={min}
          max={max}
          onChange={(e) => e.target.value && onChange(e.target.value)}
          className="absolute inset-0 opacity-0 pointer-events-none"
          tabIndex={0}
        />
      </div>
      {error && <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-danger)]">{error}</p>}
    </div>
  );
}
