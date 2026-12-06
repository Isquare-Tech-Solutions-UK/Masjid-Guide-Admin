'use client';

import type { ReactNode } from 'react';
import Modal from './Modal';
import MaskIcon from './MaskIcon';

interface WebModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: ReactNode;
  /** Grey note on the left of the footer. */
  footerNote?: ReactNode;
  /** Buttons on the right of the footer. */
  actions?: ReactNode;
  children: ReactNode;
  /** A button in the header, left of the close button (e.g. Edit). */
  headerAction?: ReactNode;
  /** Widest the panel grows: 480, 560 (default), 760, 880 or 1000. */
  size?: 'sm' | 'md' | 'lg' | 'wide' | 'xl';
  /** For a dialog that must be answered (e.g. signed out): no close button. */
  hideClose?: boolean;
}

/**
 * Admin 2.0 modal (Figma "Modal"): title and subtitle with a close button,
 * a body, and a footer with a note on the left and the actions on the right.
 */
const WIDTHS = { sm: 'max-w-[480px]', md: 'max-w-[560px]', lg: 'max-w-[760px]', wide: 'max-w-[880px]', xl: 'max-w-[1000px]' } as const;

export default function WebModal({ isOpen, onClose, title, subtitle, footerNote, actions, headerAction, children, size = 'md', hideClose }: WebModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} className={`${WIDTHS[size]} overflow-hidden !rounded-[20px] shadow-[0px_-4px_24px_0px_rgba(13,13,18,0.1)]`}>
      <div className={`flex ${headerAction ? 'items-center gap-[16px]' : 'items-start gap-[12px]'} px-[24px] py-[20px] border-b border-[var(--color-border-default)]`}>
        <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
          <h2 className="font-urbanist font-semibold text-[20px] leading-[28px] text-[var(--color-text-primary)]">{title}</h2>
          {subtitle && <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">{subtitle}</p>}
        </div>
        {headerAction}
        {!hideClose && <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="shrink-0 size-[36px] flex items-center justify-center rounded-full text-[var(--color-icon-secondary)] hover:bg-[var(--color-bg-hover)] transition-colors"
        >
          <MaskIcon src="/icons/ui/close.svg" size={20} />
        </button>}
      </div>
      <div className="flex flex-col gap-[16px] p-[24px] max-h-[calc(100vh-240px)] overflow-y-auto">{children}</div>
      {(footerNote || actions) && (
        <div className="flex flex-wrap items-center gap-[12px] px-[24px] py-[16px] border-t border-[var(--color-border-default)]">
          <div className="flex-1 min-w-[160px] font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{footerNote}</div>
          <div className="flex items-center gap-[8px]">{actions}</div>
        </div>
      )}
    </Modal>
  );
}
