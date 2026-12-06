'use client';

export interface TabOption<K extends string> {
  key: K;
  label: string;
  count?: number;
}

interface TabsProps<K extends string> {
  tabs: TabOption<K>[];
  active: K;
  onChange: (key: K) => void;
}

/** Underline tabs for peer views (Figma "Tab Item"), 24 apart over a 1 px line. */
export default function Tabs<K extends string>({ tabs, active, onChange }: TabsProps<K>) {
  return (
    <div role="tablist" className="flex items-start gap-[24px] border-b border-[var(--color-border-default)] w-full overflow-x-auto">
      {tabs.map((t) => {
        const on = t.key === active;
        return (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(t.key)}
            className="flex flex-col items-center shrink-0"
          >
            <span className="flex items-center gap-[6px] px-[4px] py-[10px]">
              <span className={`font-inter font-medium text-[14px] leading-[20px] whitespace-nowrap ${on ? 'text-[var(--color-text-brand)]' : 'text-[var(--color-text-secondary)]'}`}>
                {t.label}
              </span>
              {t.count !== undefined && (
                <span className={`px-[7px] py-px rounded-full font-urbanist font-semibold text-[12px] leading-[16px] ${on ? 'bg-[var(--color-bg-brand)] text-[var(--color-text-on-brand)]' : 'bg-[var(--color-bg-surface-subtle)] text-[var(--color-text-secondary)]'}`}>
                  {t.count}
                </span>
              )}
            </span>
            <span className={`h-[2px] w-full ${on ? 'bg-[var(--color-bg-brand)]' : 'bg-transparent'}`} />
          </button>
        );
      })}
    </div>
  );
}
