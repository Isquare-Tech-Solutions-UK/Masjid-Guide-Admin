'use client';

import { useState } from 'react';
import WebButton from '@/components/ui/WebButton';

interface NameEditorProps {
  initial?: string;
  label: string;
  placeholder?: string;
  maxLength: number;
  saveLabel?: string;
  onSave: (name: string) => Promise<void>;
  onCancel: () => void;
}

/** A name field with Save and Cancel, for adding or renaming an item in place. Enter saves, Escape cancels. */
export default function NameEditor({ initial = '', label, placeholder, maxLength, saveLabel = 'Save', onSave, onCancel }: NameEditorProps) {
  const [name, setName] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const save = async () => {
    const value = name.trim();
    if (!value) {
      setError('Enter a name');
      return;
    }
    if (value === initial) {
      onCancel();
      return;
    }
    setBusy(true);
    setError(undefined);
    try {
      await onSave(value);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'That couldn’t be saved. Try again.');
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-[4px]">
      <div className="flex flex-wrap items-center gap-[8px]">
        <input
          autoFocus
          aria-label={label}
          aria-invalid={error ? true : undefined}
          value={name}
          maxLength={maxLength}
          placeholder={placeholder}
          onChange={(e) => { setName(e.target.value); setError(undefined); }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') void save();
            if (e.key === 'Escape') onCancel();
          }}
          className={`h-[36px] flex-[1_1_160px] max-w-[360px] min-w-0 px-[12px] rounded-[8px] bg-[var(--color-bg-surface)] font-inter text-[14px] leading-[20px] text-[var(--color-text-primary)] outline-none border focus:border-[1.5px] ${error ? 'border-[var(--color-border-danger)]' : 'border-[var(--color-border-default)] focus:border-[var(--color-border-brand)]'}`}
        />
        <WebButton size="sm" onClick={save} isLoading={busy}>{saveLabel}</WebButton>
        <WebButton size="sm" variant="ghost" onClick={onCancel} disabled={busy}>Cancel</WebButton>
      </div>
      {error && <p role="alert" className="font-inter text-[12px] leading-[16px] text-[var(--color-text-danger)]">{error}</p>}
    </div>
  );
}
