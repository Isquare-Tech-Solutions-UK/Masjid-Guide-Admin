import MaskIcon from './MaskIcon';

interface IconButtonProps {
  icon: string;
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  /** Mirror the icon, e.g. a left chevron used as "next". */
  flip?: boolean;
}

/** Round 36 px outline button with one 20 px icon (Figma "Icon Button"). */
export default function IconButton({ icon, label, onClick, disabled, flip }: IconButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="shrink-0 size-[36px] flex items-center justify-center rounded-full border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-hover)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
    >
      <MaskIcon src={icon} size={20} className={flip ? '-scale-x-100' : ''} />
    </button>
  );
}
