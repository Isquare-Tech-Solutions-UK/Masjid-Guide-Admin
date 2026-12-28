'use client';

import { useId } from 'react';
import MaskIcon from './MaskIcon';

interface SelectFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly { value: string; label: string }[];
  helper?: string;
  error?: string;
}

/** Admin 2.0 dropdown (Figma "Web Field", select type): a native select styled like WebField. */
export default function SelectField({ label, value, onChange, options, helper, error }: SelectFieldProps) {
  const id = useId();
  const note = error ?? helper;
  return (
    <div className="flex flex-col gap-[6px] w-full min-w-0">
      <label htmlFor={id} className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-primary)]">{label}</label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          className={`appearance-none h-[40px] w-full pl-[12px] pr-[36px] rounded-[8px] bg-[var(--color-bg-surface)] font-inter text-[14px] leading-[20px] text-[var(--color-text-primary)] outline-none transition-colors
            ${error ? 'border border-[var(--color-border-danger)]' : 'border border-[var(--color-border-default)] focus:border-[1.5px] focus:border-[var(--color-border-brand)]'}`}
        >
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <MaskIcon src="/icons/ui/chevron-left.svg" size={16} className="pointer-events-none absolute right-[12px] top-1/2 -translate-y-1/2 -rotate-90 text-[var(--color-icon-secondary)]" />
      </div>
      {note && <p className={`font-inter text-[12px] leading-[16px] ${error ? 'text-[var(--color-text-danger)]' : 'text-[var(--color-text-tertiary)]'}`}>{note}</p>}
    </div>
  );
}
