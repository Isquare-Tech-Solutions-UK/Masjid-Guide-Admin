'use client';

import { useCallback, useId, useRef, useState, type RefObject } from 'react';
import MaskIcon from './MaskIcon';
import { DatePopover, RangeDatePanel, SingleDatePanel, fieldDate } from './DatePicker';

interface FieldBoxProps {
  id: string;
  label: string;
  text: string;
  placeholder?: string;
  open: boolean;
  error?: string;
  onToggle: () => void;
  boxRef: RefObject<HTMLButtonElement | null>;
}

/** The field itself (Figma "Web Field", date type): calendar icon and the chosen day. */
function FieldBox({ id, label, text, placeholder = 'Choose a date', open, error, onToggle, boxRef }: FieldBoxProps) {
  return (
    <div className="flex flex-col gap-[6px] flex-1 min-w-0">
      {label && <label htmlFor={id} className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-primary)]">{label}</label>}
      <button
        ref={boxRef}
        id={id}
        type="button"
        onClick={onToggle}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={label ? undefined : 'End date'}
        className={`flex items-center gap-[8px] h-[40px] px-[12px] rounded-[8px] bg-[var(--color-bg-surface)] text-left transition-colors outline-none
          ${error ? 'border border-[var(--color-border-danger)]'
            : open ? 'border-[1.5px] border-[var(--color-border-brand)]'
            : 'border border-[var(--color-border-default)] focus-visible:border-[1.5px] focus-visible:border-[var(--color-border-brand)]'}`}
      >
        <MaskIcon src="/icons/line/calendar.svg" size={16} className="text-[var(--color-icon-secondary)] shrink-0" />
        <span className={`flex-1 min-w-0 truncate font-inter text-[14px] leading-[20px] ${text ? 'text-[var(--color-text-primary)]' : 'text-[var(--color-text-tertiary)]'}`}>
          {text || placeholder}
        </span>
      </button>
      {error && error.trim() && <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-danger)]">{error}</p>}
    </div>
  );
}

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
 * Admin 2.0 date field: shows "Wed 14 Oct 2026" and opens the Date Picker
 * (Figma 04.09 / 05.10, Type=Single) under it.
 */
export default function DateField({ label, value, onChange, min, max, error, weekday }: DateFieldProps) {
  const id = useId();
  const box = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <FieldBox id={id} label={label} text={value ? fieldDate(value, weekday) : ''} open={open} error={error} onToggle={() => setOpen((o) => !o)} boxRef={box} />
      {open && (
        <DatePopover anchorRef={box} onCancel={close}>
          <SingleDatePanel value={value} min={min} max={max} onCancel={close} onApply={(v) => { onChange(v); close(); }} />
        </DatePopover>
      )}
    </>
  );
}

interface DateRangeFieldProps {
  fromLabel: string;
  toLabel: string;
  /** YYYY-MM-DD */
  from: string;
  to: string;
  onChange: (from: string, to: string) => void;
  min?: string;
  max?: string;
  fromError?: string;
  toError?: string;
  weekday?: boolean;
  /** Layout of the two fields; "contents" lets them sit in the parent's grid. */
  className?: string;
}

/**
 * Two date fields (From / To) that share one Date Picker (Figma 06.07,
 * Type=Range): clicking either opens presets and two months side by side;
 * Apply fills both.
 */
export function DateRangeField({ fromLabel, toLabel, from, to, onChange, min, max, fromError, toError, weekday, className = 'flex flex-col sm:flex-row gap-[16px]' }: DateRangeFieldProps) {
  const fromId = useId();
  const toId = useId();
  const fromBox = useRef<HTMLButtonElement>(null);
  const toBox = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState<'from' | 'to' | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const toggle = (which: 'from' | 'to') => setOpen((o) => (o === which ? null : which));
  return (
    <div className={className}>
      <FieldBox id={fromId} label={fromLabel} text={from ? fieldDate(from, weekday) : ''} open={open === 'from'} error={fromError} onToggle={() => toggle('from')} boxRef={fromBox} />
      <FieldBox id={toId} label={toLabel} text={to ? fieldDate(to, weekday) : ''} open={open === 'to'} error={toError} onToggle={() => toggle('to')} boxRef={toBox} />
      {open && (
        <DatePopover anchorRef={open === 'from' ? fromBox : toBox} onCancel={close}>
          <RangeDatePanel from={from} to={to} min={min} max={max} onCancel={close} onApply={(a, b) => { onChange(a, b); close(); }} />
        </DatePopover>
      )}
    </div>
  );
}
