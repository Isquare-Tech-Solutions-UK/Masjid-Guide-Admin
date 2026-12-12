'use client';

import { useId } from 'react';
import MaskIcon from './MaskIcon';

interface TimeFieldProps {
  value: string;
  onChange: (value: string) => void;
  /** Shown greyed when empty, e.g. the time that stays if nothing is typed. */
  placeholder?: string;
  /** Read-only grey field, e.g. "No Jama'ah" for Sunrise. */
  disabled?: boolean;
  label?: string;
  /** Screen-reader name when there is no visible label. */
  ariaLabel?: string;
  helper?: string;
  error?: string;
}

/**
 * Admin 2.0 time field (Figma "Web Field", time type): a clock icon and HH:MM
 * typed by hand. Checking the value is left to the form.
 */
export default function TimeField({ value, onChange, placeholder, disabled, label, ariaLabel, helper, error }: TimeFieldProps) {
  const id = useId();
  const note = error ?? helper;
  return (
    <div className="flex flex-col gap-[6px] flex-1 min-w-0">
      {label && (
        <label htmlFor={id} className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-primary)]">{label}</label>
      )}
      <div
        className={`flex items-center gap-[8px] h-[40px] px-[12px] rounded-[8px] transition-colors
          ${disabled
            ? 'bg-[var(--color-bg-surface-subtle)] border border-[var(--color-border-default)]'
            : error
              ? 'bg-[var(--color-bg-surface)] border border-[var(--color-border-danger)] focus-within:border-[1.5px]'
              : 'bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] focus-within:border-[1.5px] focus-within:border-[var(--color-border-brand)]'}`}
      >
        {!disabled && <MaskIcon src="/icons/line/clock.svg" size={16} className="text-[var(--color-icon-secondary)] shrink-0" />}
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          maxLength={8}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          aria-label={label ? undefined : ariaLabel}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? `${id}-note` : undefined}
          className="flex-1 min-w-0 bg-transparent outline-none font-inter text-[14px] leading-[20px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)] disabled:text-[var(--color-text-disabled)] disabled:placeholder:text-[var(--color-text-disabled)]"
        />
      </div>
      {note && (
        <p id={`${id}-note`} className={`font-inter text-[12px] leading-[16px] ${error ? 'text-[var(--color-text-danger)]' : 'text-[var(--color-text-tertiary)]'}`}>
          {note}
        </p>
      )}
    </div>
  );
}
