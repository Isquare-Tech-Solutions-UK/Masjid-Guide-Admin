'use client';

import { useEffect, useId, useRef, useState } from 'react';
import MaskIcon from '@/components/ui/MaskIcon';
import { addEventType } from '@/lib/api/events';
import { ApiError } from '@/lib/api/client';

export const MAX_TYPE_LENGTH = 20;
export const MAX_TYPES = 10;

interface TypeComboboxProps {
  value: string;
  onChange: (value: string) => void;
  types: string[];
  onTypesChange: (types: string[]) => void;
}

/**
 * Pick-or-type event type (Figma 04.03). Typing filters the masjid's types;
 * when nothing matches, "+ Add" saves the text as a new type and selects it.
 */
export default function TypeCombobox({ value, onChange, types, onTypesChange }: TypeComboboxProps) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(value);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  const text = query.trim();
  const filtered = text && text !== value ? types.filter((t) => t.toLowerCase().includes(text.toLowerCase())) : types;
  const exact = types.find((t) => t.toLowerCase() === text.toLowerCase());
  const atLimit = types.length >= MAX_TYPES;

  const pick = (t: string) => {
    onChange(t);
    setQuery(t);
    setOpen(false);
    setError(null);
  };

  const add = async () => {
    if (!text || exact || adding) return;
    if (atLimit) {
      setError('Type limit reached — manage in My Masjid');
      return;
    }
    setAdding(true);
    try {
      const next = await addEventType(text);
      onTypesChange(next);
      pick(next.find((t) => t.toLowerCase() === text.toLowerCase()) ?? text);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not add the type. Try again.');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div ref={box} className="relative flex flex-col gap-[6px] flex-1 min-w-0">
      <label htmlFor={id} className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-primary)]">Type</label>
      <div
        className={`flex items-center gap-[8px] h-[40px] px-[12px] rounded-[8px] bg-[var(--color-bg-surface)] transition-colors ${open ? 'border-[1.5px] border-[var(--color-border-brand)]' : 'border border-[var(--color-border-default)]'}`}
      >
        <input
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          autoComplete="off"
          maxLength={MAX_TYPE_LENGTH}
          value={query}
          placeholder="Pick or type a type"
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setError(null);
            if (!e.target.value.trim()) onChange('');
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              if (exact) pick(exact);
              else void add();
            }
            if (e.key === 'Escape') setOpen(false);
          }}
          onBlur={() => {
            // Leaving the field keeps a typed match; anything else falls back to the picked type.
            if (exact) onChange(exact);
          }}
          className="flex-1 min-w-0 bg-transparent outline-none font-inter text-[14px] leading-[20px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)]"
        />
        <button type="button" tabIndex={-1} aria-label="Show types" onClick={() => setOpen((o) => !o)} className="shrink-0 text-[var(--color-icon-secondary)]">
          <MaskIcon src="/icons/nav/chevron-down.svg" size={16} className={open ? 'rotate-180' : ''} />
        </button>
      </div>
      {error && <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-danger)]">{error}</p>}
      {open && (
        <div
          id={`${id}-list`}
          role="listbox"
          className="absolute z-20 top-[70px] left-0 w-full min-w-[220px] flex flex-col p-[4px] rounded-[12px] bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] shadow-[0px_8px_24px_rgba(13,13,18,0.12)]"
        >
          {text && !exact && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={add}
              disabled={adding}
              className="flex items-center gap-[8px] px-[10px] py-[8px] rounded-[8px] bg-[var(--color-bg-brand-subtle)] text-left font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-brand)]"
            >
              <MaskIcon src="/icons/ui/plus.svg" size={16} className="shrink-0" />
              {adding ? 'Adding…' : `Add “${text}” as a new type`}
            </button>
          )}
          <p className="px-[10px] pt-[10px] pb-[4px] font-inter font-semibold text-[11px] leading-[16px] tracking-[0.4px] uppercase text-[var(--color-text-tertiary)]">Your types</p>
          <div className="max-h-[220px] overflow-y-auto flex flex-col">
            {filtered.length === 0 && (
              <p className="px-[10px] py-[8px] font-inter text-[13px] leading-[18px] text-[var(--color-text-tertiary)]">No type matches.</p>
            )}
            {filtered.map((t) => (
              <button
                key={t}
                type="button"
                role="option"
                aria-selected={t === value}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pick(t)}
                className={`flex items-center gap-[8px] px-[10px] py-[8px] rounded-[8px] text-left font-inter text-[14px] leading-[20px] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-hover)] ${t === value ? 'bg-[var(--color-bg-hover)]' : ''}`}
              >
                <span className="flex-1">{t}</span>
                {t === value && <MaskIcon src="/icons/events/check.svg" size={16} className="text-[var(--color-text-brand)]" />}
              </button>
            ))}
          </div>
          <p className="mt-[4px] px-[10px] py-[8px] border-t border-[var(--color-border-default)] font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">
            Manage types in My Masjid → Event types
          </p>
        </div>
      )}
    </div>
  );
}
