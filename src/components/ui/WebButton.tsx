import Link from 'next/link';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'md' | 'sm';

const base =
  'inline-flex items-center justify-center gap-[8px] rounded-[8px] font-inter font-medium text-[13px] leading-[18px] whitespace-nowrap transition-colors disabled:cursor-not-allowed';

const variants: Record<Variant, string> = {
  primary:
    'bg-[var(--color-bg-brand)] text-[var(--color-text-on-brand)] hover:bg-[#065d29] disabled:bg-[var(--color-bg-disabled)] disabled:text-[var(--color-text-disabled)]',
  secondary:
    'bg-[var(--color-bg-surface)] border border-[var(--color-border-strong)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-hover)]',
  ghost: 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-hover)]',
  danger: 'bg-[var(--color-bg-danger-subtle)] text-[var(--color-text-danger)] hover:bg-[#fde3e3] disabled:opacity-60',
};

const sizes: Record<Size, string> = {
  md: 'h-[40px] px-[16px]',
  sm: 'h-[32px] px-[12px]',
};

interface CommonProps {
  variant?: Variant;
  /** md (40) for page actions, sm (32) inside tables and cards. */
  size?: Size;
  fullWidth?: boolean;
  children: ReactNode;
  className?: string;
}

export function webButtonClass({ variant = 'primary', size = 'md', fullWidth, className = '' }: Omit<CommonProps, 'children'>) {
  return `${base} ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`;
}

interface WebButtonProps extends CommonProps, Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> {
  isLoading?: boolean;
}

/** Admin 2.0 button (Figma "Web Button"): radius 8, Inter Medium 13. */
export default function WebButton({ variant, size, fullWidth, className, isLoading, disabled, children, type = 'button', ...rest }: WebButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={webButtonClass({ variant, size, fullWidth, className })}
      {...rest}
    >
      {isLoading && <span className="size-[14px] rounded-full border-2 border-current border-t-transparent animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

interface WebLinkButtonProps extends CommonProps {
  href: string;
  external?: boolean;
}

/** A link that looks like a {@link WebButton}. */
export function WebLinkButton({ href, external, variant, size, fullWidth, className, children }: WebLinkButtonProps) {
  const cls = webButtonClass({ variant, size, fullWidth, className });
  return external ? (
    <a href={href} className={cls} target="_blank" rel="noopener noreferrer">{children}</a>
  ) : (
    <Link href={href} className={cls}>{children}</Link>
  );
}
