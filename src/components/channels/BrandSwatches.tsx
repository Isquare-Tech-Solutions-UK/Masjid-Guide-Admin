'use client';

import { BRAND_COLOURS } from '@/lib/channels';

/** Brand colour picker (Figma "Swatches"): four round swatches, the chosen one ringed. */
export default function BrandSwatches({ value, onChange, labelId }: { value: string; onChange: (colour: string) => void; labelId: string }) {
  return (
    <div role="radiogroup" aria-labelledby={labelId} className="flex items-center gap-[8px]">
      {BRAND_COLOURS.map((c) => {
        const chosen = c.value === value.toLowerCase();
        return (
          <button
            key={c.value}
            type="button"
            role="radio"
            aria-checked={chosen}
            aria-label={c.name}
            title={c.name}
            onClick={() => onChange(c.value)}
            className="size-[32px] rounded-full transition-shadow focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-border-brand)]"
            style={{
              backgroundColor: c.value,
              boxShadow: chosen ? `0 0 0 2px var(--color-bg-surface), 0 0 0 4px ${c.value}` : undefined,
            }}
          />
        );
      })}
    </div>
  );
}
