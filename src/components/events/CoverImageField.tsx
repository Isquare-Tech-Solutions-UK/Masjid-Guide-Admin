'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import MaskIcon from '@/components/ui/MaskIcon';
import WebButton from '@/components/ui/WebButton';

const MAX_BYTES = 5 * 1024 * 1024;

interface CoverImageFieldProps {
  file: File | null;
  /** The saved image when editing. */
  existingUrl?: string | null;
  onChange: (file: File | null) => void;
}

/** Dashed drop zone for the cover image: JPG or PNG, landscape, at most 5 MB. */
export default function CoverImageField({ file, existingUrl, onChange }: CoverImageFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const take = (f: File | undefined) => {
    if (!f) return;
    if (!['image/jpeg', 'image/png'].includes(f.type)) {
      setError('Use a JPG or PNG image.');
      return;
    }
    if (f.size > MAX_BYTES) {
      setError('That image is over 5 MB. Try a smaller one.');
      return;
    }
    setError(null);
    onChange(f);
  };

  const shown = preview ?? existingUrl ?? null;

  return (
    <div className="flex flex-col gap-[6px]">
      <input ref={input} type="file" accept="image/jpeg,image/png" className="sr-only" aria-label="Cover image" onChange={(e) => { take(e.target.files?.[0]); e.target.value = ''; }} />
      {shown ? (
        <div className="relative rounded-[12px] overflow-hidden border border-[var(--color-border-default)]">
          {/* eslint-disable-next-line @next/next/no-img-element -- local blob or uploaded image URL */}
          <img src={shown} alt="Cover image" className="w-full aspect-[2/1] object-contain bg-[var(--color-bg-surface-subtle)]" />
          <div className="absolute right-[12px] bottom-[12px] flex gap-[8px]">
            <WebButton variant="secondary" size="sm" onClick={() => input.current?.click()}>Change</WebButton>
            {file && <WebButton variant="secondary" size="sm" onClick={() => onChange(null)}>Remove</WebButton>}
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => input.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); take(e.dataTransfer.files?.[0]); }}
          className="flex flex-col items-center justify-center gap-[8px] py-[28px] px-[16px] rounded-[12px] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-bg-surface-subtle)] hover:bg-[var(--color-bg-hover)] transition-colors"
        >
          <span className="size-[40px] rounded-full bg-[var(--color-bg-brand-subtle)] flex items-center justify-center text-[var(--color-text-brand)]">
            <MaskIcon src="/icons/events/gift.svg" size={20} />
          </span>
          <span className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">Add a cover image</span>
          <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">JPG or PNG, landscape, at least 1200 × 600 · Max 5 MB</span>
        </button>
      )}
      {error && <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-danger)]">{error}</p>}
    </div>
  );
}
