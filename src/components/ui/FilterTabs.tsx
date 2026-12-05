export interface FilterOption<K extends string> {
  key: K;
  label: string;
  count?: number;
}

interface FilterTabsProps<K extends string> {
  options: FilterOption<K>[];
  active: K;
  onChange: (key: K) => void;
  label?: string;
}

/** Figma "Filter Item" group: status filters above a table, in a grey pill. */
export default function FilterTabs<K extends string>({ options, active, onChange, label = 'Filter' }: FilterTabsProps<K>) {
  return (
    <div role="tablist" aria-label={label} className="flex items-start gap-[2px] p-[4px] rounded-[12px] bg-[var(--color-bg-surface-subtle)] overflow-x-auto max-w-full">
      {options.map((o) => {
        const on = o.key === active;
        return (
          <button
            key={o.key}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(o.key)}
            className={`flex items-center gap-[6px] px-[12px] py-[6px] rounded-[8px] whitespace-nowrap transition-colors ${on ? 'bg-[var(--color-bg-surface)] shadow-[0px_2px_4px_rgba(13,13,18,0.05),0px_1px_1px_rgba(13,13,18,0.04)]' : 'hover:bg-[var(--color-bg-hover)]'}`}
          >
            <span className={`font-inter font-medium text-[13px] leading-[18px] ${on ? 'text-[var(--color-text-primary)]' : 'text-[var(--color-text-secondary)]'}`}>{o.label}</span>
            {o.count !== undefined && <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{o.count}</span>}
          </button>
        );
      })}
    </div>
  );
}
