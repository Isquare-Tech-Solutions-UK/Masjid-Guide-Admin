import MaskIcon from './MaskIcon';

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
}

/** Figma "Web Field", search type: 40 high with a search icon, no label. */
export default function SearchField({ value, onChange, placeholder, className = '' }: SearchFieldProps) {
  return (
    <label className={`flex items-center gap-[8px] h-[40px] px-[12px] rounded-[8px] bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] focus-within:border-[1.5px] focus-within:border-[var(--color-border-brand)] ${className}`}>
      <MaskIcon src="/icons/line/search-normal.svg" size={16} className="shrink-0 text-[var(--color-icon-secondary)]" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="flex-1 min-w-0 bg-transparent outline-none font-inter text-[14px] leading-[20px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)]"
      />
    </label>
  );
}
