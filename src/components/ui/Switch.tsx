interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}

/** 44×24 toggle switch. The label is for screen readers; show visible text next to it. */
export default function Switch({ checked, onChange, label }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative shrink-0 w-[44px] h-[24px] rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-[var(--color-border-brand)] ${checked ? 'bg-[var(--color-bg-brand)]' : 'bg-[var(--color-border-strong)]'}`}
    >
      <span className={`absolute top-[2px] size-[20px] rounded-full bg-white shadow transition-[left] ${checked ? 'left-[22px]' : 'left-[2px]'}`} />
    </button>
  );
}
