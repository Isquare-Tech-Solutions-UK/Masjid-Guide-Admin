import MaskIcon from '@/components/ui/MaskIcon';

interface QuickActionProps {
  icon: string;
  title: string;
  hint: string;
  onClick: () => void;
}

/** Figma "Quick Action": a shortcut to one of the everyday jobs. */
export default function QuickAction({ icon, title, hint, onClick }: QuickActionProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex-1 min-w-[220px] flex items-center gap-[12px] p-[16px] rounded-[16px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] text-left hover:border-[var(--color-border-brand)] transition-colors"
    >
      <span className="p-[10px] rounded-[12px] bg-[var(--color-bg-brand-subtle)] flex">
        <MaskIcon src={icon} size={20} className="text-[var(--color-text-brand)]" />
      </span>
      <span className="flex-1 min-w-0 flex flex-col gap-[2px]">
        <span className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">{title}</span>
        <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{hint}</span>
      </span>
      <MaskIcon src="/icons/home/chevron-right.svg" size={18} className="text-[var(--color-text-tertiary)]" />
    </button>
  );
}
