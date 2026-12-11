'use client';

import { useEffect, useId, useRef, useState } from 'react';
import MaskIcon from './MaskIcon';
import { ApiError } from '@/lib/api/client';

interface PickOrAddFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** The masjid's own list (event types, campaign categories…). */
  items: string[];
  onItemsChange: (items: string[]) => void;
  /** Saves a new item and returns the whole list. */
  addItem: (text: string) => Promise<string[]>;
  /** Singular noun in sentence case: "type", "category". */
  noun: string;
  /** Plural for the list heading: "types", "categories". */
  nounPlural: string;
  /** Footer hint, e.g. "Manage types in My Masjid → Event types". */
  manageHint: string;
  maxLength?: number;
  maxItems?: number;
  helper?: string;
  error?: string;
  /** Width in its row; defaults to sharing the row equally. */
  className?: string;
}

/**
 * Pick-or-type dropdown (Figma "Type dropdown — open (pick or type)", 4518:43587).
 * Typing filters the list; when nothing matches, "+ Add “…” as a new …" saves the
 * text to the masjid's list and selects it. The picked item has a check.
 */
export default function PickOrAddField({
  label, value, onChange, items, onItemsChange, addItem, noun, nounPlural, manageHint,
  maxLength = 40, maxItems, helper, error: fieldError, className = 'flex-1 min-w-0',
}: PickOrAddFieldProps) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(value);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { if (!open) setQuery(value); }, [value, open]);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  const text = query.trim();
  const filtered = text && text !== value ? items.filter((t) => t.toLowerCase().includes(text.toLowerCase())) : items;
  const exact = items.find((t) => t.toLowerCase() === text.toLowerCase());
  const atLimit = maxItems !== undefined && items.length >= maxItems;

  const pick = (t: string) => {
    onChange(t);
    setQuery(t);
    setOpen(false);
    setError(null);
  };

  const add = async () => {
    if (!text || exact || adding) return;
    if (atLimit) {
      setError(`You have ${maxItems} ${nounPlural} already. ${manageHint}.`);
      return;
    }
    setAdding(true);
    try {
      const next = await addItem(text);
      onItemsChange(next);
      pick(next.find((t) => t.toLowerCase() === text.toLowerCase()) ?? text);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : `Could not add the ${noun}. Try again.`);
    } finally {
      setAdding(false);
    }
  };

  const shownError = error ?? fieldError;
  const note = shownError ?? helper;

  return (
    <div ref={box} className={`relative flex flex-col gap-[6px] ${className}`}>
      <label htmlFor={id} className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-primary)]">{label}</label>
      <div
        className={`flex items-center gap-[8px] h-[40px] px-[12px] rounded-[8px] bg-[var(--color-bg-surface)] transition-colors
          ${shownError ? 'border border-[var(--color-border-danger)]' : open ? 'border-[1.5px] border-[var(--color-border-brand)]' : 'border border-[var(--color-border-default)]'}`}
      >
        <input
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          autoComplete="off"
          maxLength={maxLength}
          value={query}
          placeholder={`Pick or type a ${noun}`}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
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
            if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); }
          }}
          onBlur={() => {
            // Leaving the field keeps a typed match; anything else falls back to the picked item.
            if (exact) onChange(exact);
          }}
          className="flex-1 min-w-0 bg-transparent outline-none font-inter text-[14px] leading-[20px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)]"
        />
        <button type="button" tabIndex={-1} aria-label={`Show ${nounPlural}`} onClick={() => setOpen((o) => !o)} className="shrink-0 text-[var(--color-icon-secondary)]">
          <MaskIcon src="/icons/ui/chevron-down.svg" size={16} className={open ? 'rotate-180' : ''} />
        </button>
      </div>
      {note && <p className={`font-inter text-[12px] leading-[16px] ${shownError ? 'text-[var(--color-text-danger)]' : 'text-[var(--color-text-tertiary)]'}`}>{note}</p>}
      {open && (
        <div
          id={`${id}-list`}
          role="listbox"
          className="absolute z-30 top-[70px] left-0 w-full min-w-[240px] flex flex-col gap-[2px] p-[6px] rounded-[12px] bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] shadow-[0_4px_12px_-2px_rgba(0,0,0,0.12)] animate-[popover-in_140ms_ease-out]"
        >
          {text && !exact && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={add}
              disabled={adding}
              className="flex items-center gap-[8px] px-[10px] py-[8px] rounded-[8px] bg-[var(--color-bg-brand-subtle)] text-left font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-brand)]"
            >
              <MaskIcon src="/icons/ui/plus.svg" size={16} className="shrink-0" />
              <span className="min-w-0">{adding ? 'Adding…' : `Add “${text}” as a new ${noun}`}</span>
            </button>
          )}
          <p className="px-[10px] pt-[8px] pb-[4px] font-inter font-semibold text-[12px] leading-[16px] tracking-[0.4px] uppercase text-[var(--color-text-tertiary)]">Your {nounPlural}</p>
          <div className="max-h-[228px] overflow-y-auto flex flex-col gap-[2px]">
            {filtered.length === 0 && (
              <p className="px-[10px] py-[8px] font-inter text-[13px] leading-[18px] text-[var(--color-text-tertiary)]">No {noun} matches.</p>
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
                <span className="flex-1 min-w-0 truncate">{t}</span>
                {t === value && <MaskIcon src="/icons/ui/check.svg" size={16} className="shrink-0 text-[var(--color-text-brand)]" />}
              </button>
            ))}
          </div>
          <p className="px-[10px] pt-[8px] pb-[4px] border-t border-[var(--color-border-default)] font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">
            {manageHint}
          </p>
        </div>
      )}
    </div>
  );
}
