'use client';

import { useState } from 'react';
import MaskIcon from '@/components/ui/MaskIcon';

interface ChoiceChipsProps {
  /** Small heading above the chips, e.g. "Services". */
  label: string;
  choices: readonly { key: string; label: string }[];
  selected: Record<string, boolean>;
  onToggle: (key: string) => void;
  /** The masjid's own items: always on, removed with their ×. */
  own: string[];
  onAdd: (name: string) => string | undefined;
  onRemove: (name: string) => void;
}

const chip = 'inline-flex items-center gap-[6px] h-[36px] px-[16px] rounded-full font-urbanist font-semibold text-[14px] leading-[18px] whitespace-nowrap transition-colors';
const on = 'bg-[var(--color-bg-brand)] text-[var(--color-text-on-brand)] hover:bg-[#065d29]';
const off = 'bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-hover)]';

/** Figma "Chip" row for services or facilities: tap to tick, plus a dashed Add chip for the masjid's own. */
export default function ChoiceChips({ label, choices, selected, onToggle, own, onAdd, onRemove }: ChoiceChipsProps) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string>();

  const commit = () => {
    if (!draft.trim()) {
      setAdding(false);
      setError(undefined);
      return;
    }
    const problem = onAdd(draft);
    if (problem) {
      setError(problem);
      return;
    }
    setDraft('');
    setError(undefined);
    setAdding(false);
  };

  return (
    <div className="flex flex-col gap-[16px] w-full" role="group" aria-label={label}>
      <p className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-primary)]">{label}</p>
      <div className="flex flex-wrap items-start gap-[8px]">
        {choices.map((c) => (
          <button key={c.key} type="button" aria-pressed={selected[c.key]} onClick={() => onToggle(c.key)} className={`${chip} ${selected[c.key] ? on : off}`}>
            {c.label}
          </button>
        ))}
        {own.map((name) => (
          <span key={name} className={`${chip} ${on} pr-[10px]`}>
            {name}
            <button
              type="button"
              onClick={() => onRemove(name)}
              aria-label={`Remove ${name}`}
              className="size-[20px] -mr-[2px] rounded-full flex items-center justify-center hover:bg-[var(--color-bg-on-brand-subtle)]"
            >
              <MaskIcon src="/icons/ui/close.svg" size={14} />
            </button>
          </span>
        ))}
        {adding ? (
          <span className="inline-flex flex-col gap-[4px]">
            <input
              autoFocus
              value={draft}
              aria-label={`Add to ${label.toLowerCase()}`}
              aria-invalid={error ? true : undefined}
              placeholder="Type, then press Enter"
              onChange={(e) => { setDraft(e.target.value); setError(undefined); }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') { e.preventDefault(); commit(); }
                if (e.key === 'Escape') { setDraft(''); setError(undefined); setAdding(false); }
              }}
              onBlur={commit}
              className={`h-[36px] w-[220px] max-w-full px-[14px] rounded-full bg-[var(--color-bg-surface)] font-inter text-[13px] leading-[18px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)] outline-none border-[1.5px] ${error ? 'border-[var(--color-border-danger)]' : 'border-[var(--color-border-brand)]'}`}
            />
            {error && <span className="px-[14px] font-inter text-[12px] leading-[16px] text-[var(--color-text-danger)]">{error}</span>}
          </span>
        ) : (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="inline-flex items-center gap-[6px] px-[14px] py-[8px] rounded-full border border-dashed border-[var(--color-border-brand)] text-[var(--color-text-brand)] font-inter font-medium text-[13px] leading-[18px] hover:bg-[var(--color-bg-brand-subtle)]"
          >
            <MaskIcon src="/icons/ui/plus.svg" size={14} />
            Add
          </button>
        )}
      </div>
    </div>
  );
}
