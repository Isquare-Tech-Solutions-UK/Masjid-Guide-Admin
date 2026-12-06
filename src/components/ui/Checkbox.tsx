import type { ReactNode } from 'react';
import MaskIcon from './MaskIcon';

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: ReactNode;
  /** Grey text after the label. */
  hint?: ReactNode;
  disabled?: boolean;
}

/** 20 px brand tick box with a label. */
export default function Checkbox({ checked, onChange, label, hint, disabled }: CheckboxProps) {
  return (
    <label className={`inline-flex items-center gap-[8px] ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}>
      <input type="checkbox" className="peer sr-only" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span
        aria-hidden="true"
        className={`shrink-0 size-[20px] rounded-[4px] flex items-center justify-center transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--color-border-brand)] ${checked ? 'bg-[var(--color-bg-brand)] text-[var(--color-text-on-brand)]' : 'bg-[var(--color-bg-surface)] border border-[var(--color-border-strong)]'}`}
      >
        {checked && <MaskIcon src="/icons/events/check.svg" size={16} />}
      </span>
      <span className="font-inter text-[14px] leading-[20px] text-[var(--color-text-primary)]">{label}</span>
      {hint && <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{hint}</span>}
    </label>
  );
}
