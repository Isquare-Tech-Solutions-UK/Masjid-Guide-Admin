'use client';

import MaskIcon from '@/components/ui/MaskIcon';

export type ProductView = 'overview' | 'app' | 'website' | 'tv';

const ITEMS: { key: ProductView; label: string; icon: string }[] = [
  { key: 'overview', label: 'Overview', icon: '/icons/plans/element-3.svg' },
  { key: 'app', label: 'Application', icon: '/icons/access/mobile.svg' },
  { key: 'website', label: 'Pages', icon: '/icons/access/global.svg' },
  { key: 'tv', label: 'Screens', icon: '/icons/access/monitor-mobile.svg' },
];

/** Overview / Application / Pages / Screens under the My Masjid tabs (Figma "Product Sub-nav"). */
export default function ProductSubNav({ active, onChange }: { active: ProductView; onChange: (view: ProductView) => void }) {
  return (
    <nav aria-label="Application, Pages & Screens" className="self-start max-w-full overflow-x-auto">
      <ul className="flex gap-[4px] p-[4px] rounded-[12px] bg-[var(--color-bg-surface-subtle)]">
        {ITEMS.map((item) => {
          const on = item.key === active;
          return (
            <li key={item.key}>
              <button
                type="button"
                aria-current={on ? 'page' : undefined}
                onClick={() => { if (!on) onChange(item.key); }}
                className={`flex items-center gap-[8px] pl-[14px] pr-[16px] py-[8px] rounded-[9px] border whitespace-nowrap transition-colors ${on
                  ? 'bg-[var(--color-bg-surface)] border-[var(--color-border-default)] shadow-[0px_1px_3px_0px_#0f172914]'
                  : 'border-transparent hover:bg-[var(--color-bg-hover)]'}`}
              >
                <MaskIcon src={item.icon} size={18} className={on ? 'text-[var(--color-text-brand)]' : 'text-[var(--color-icon-secondary)]'} />
                <span className={`font-inter text-[14px] leading-[20px] ${on ? 'font-semibold text-[var(--color-text-primary)]' : 'font-medium text-[var(--color-text-secondary)]'}`}>{item.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
