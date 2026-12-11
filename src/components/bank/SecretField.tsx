'use client';

import { useId, useState } from 'react';
import MaskIcon from '@/components/ui/MaskIcon';

interface SecretFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Shown while empty, e.g. the saved key masked: sk_live_••••4f2a. */
  placeholder?: string;
  helper?: string;
  error?: string;
}

/** A key field that hides what's typed, with an eye button beside it to show it (Figma 08.01). */
export default function SecretField({ label, value, onChange, placeholder, helper, error }: SecretFieldProps) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const note = error ?? helper;
  return (
    <div className="flex flex-col gap-[6px] w-full min-w-0">
      <label htmlFor={id} className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-primary)]">{label}</label>
      <div className="flex items-center gap-[8px]">
        <input
          id={id}
          type={shown ? 'text' : 'password'}
          value={value}
          placeholder={placeholder}
          autoComplete="off"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? `${id}-note` : undefined}
          onChange={(e) => onChange(e.target.value)}
          className={`flex-1 min-w-0 h-[40px] px-[12px] rounded-[8px] bg-[var(--color-bg-surface)] font-inter text-[14px] leading-[20px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] outline-none focus:border-[1.5px] ${error ? 'border border-[var(--color-border-danger)]' : 'border border-[var(--color-border-default)] focus:border-[var(--color-border-brand)]'}`}
        />
        <button
          type="button"
          onClick={() => setShown((s) => !s)}
          aria-label={shown ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={shown}
          className={`shrink-0 size-[32px] rounded-full flex items-center justify-center hover:bg-[var(--color-bg-hover)] ${shown ? 'text-[var(--color-text-brand)]' : 'text-[var(--color-text-secondary)]'}`}
        >
          <MaskIcon src="/icons/line/eye.svg" size={20} />
        </button>
      </div>
      {note && (
        <p id={`${id}-note`} className={`font-inter text-[12px] leading-[16px] ${error ? 'text-[var(--color-text-danger)]' : 'text-[var(--color-text-tertiary)]'}`}>{note}</p>
      )}
    </div>
  );
}
