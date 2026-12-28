import MaskIcon from './MaskIcon';

interface IconButtonProps {
  icon: string;
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  /** Mirror the icon, e.g. a left chevron used as "next". */
  flip?: boolean;
  /** outline (default): bordered, for toolbars. plain: no border, for table rows. */
  variant?: 'outline' | 'plain';
  tone?: 'default' | 'danger';
}

/** Round 36 px outline button with one 20 px icon (Figma "Icon Button"). */
export default function IconButton({ icon, label, onClick, disabled, flip, variant = 'outline', tone = 'default' }: IconButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`shrink-0 size-[36px] flex items-center justify-center rounded-full hover:bg-[var(--color-bg-hover)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors
        ${variant === 'outline' ? 'border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]' : ''}
        ${tone === 'danger' ? 'text-[var(--color-text-danger)]' : variant === 'plain' ? 'text-[var(--color-text-secondary)]' : 'text-[var(--color-text-primary)]'}`}
    >
      <MaskIcon src={icon} size={20} className={flip ? '-scale-x-100' : ''} />
    </button>
  );
}
