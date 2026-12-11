'use client';

import MaskIcon from '@/components/ui/MaskIcon';
import { BRAND_COLOURS } from '@/lib/channels';

/** Brand colour picker (Figma 09.26 "Swatches"): five round colours, the chosen one ringed and ticked; green is the default. */
export default function BrandSwatches({ value, onChange, labelId }: { value: string; onChange: (colour: string) => void; labelId: string }) {
  return (
    <div role="radiogroup" aria-labelledby={labelId} className="flex flex-wrap items-start gap-[20px]">
      {BRAND_COLOURS.map((c, i) => {
        const chosen = c.value === value.toLowerCase();
        return (
          <div key={c.value} className="flex flex-col items-center gap-[6px]">
            <button
              type="button"
              role="radio"
              aria-checked={chosen}
              aria-label={i === 0 ? `${c.name} (default)` : c.name}
              title={c.name}
              onClick={() => onChange(c.value)}
              className="size-[44px] rounded-full flex items-center justify-center text-white transition-shadow focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-border-brand)]"
              style={{
                backgroundColor: c.value,
                boxShadow: chosen ? `inset 0 0 0 4px var(--color-bg-surface), 0 0 0 2px ${c.value}` : undefined,
              }}
            >
              {chosen && <MaskIcon src="/icons/access/check-16.svg" size={16} />}
            </button>
            {i === 0 && <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-secondary)]">Default</span>}
          </div>
        );
      })}
    </div>
  );
}
