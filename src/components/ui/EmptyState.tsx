import type { ReactNode } from 'react';
import MaskIcon from './MaskIcon';
import WebButton from './WebButton';
import { VIDEOS_URL } from '@/lib/support';

interface EmptyStateProps {
  icon: string;
  title: string;
  children: ReactNode;
  /** The one green button, e.g. New event. */
  action?: { label: string; onClick: () => void; icon?: string };
  /** A quiet button instead, e.g. Clear search. */
  secondary?: { label: string; onClick: () => void };
  /** Adds "Watch how (1 min)", opening our videos in a new tab. */
  watchHow?: boolean;
}

/**
 * Web Empty State (Figma 12.01–12.05): what's missing, why it matters, one
 * button, and optionally a short video. Also used for "no search results".
 */
export default function EmptyState({ icon, title, children, action, secondary, watchHow }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-[16px] px-[24px] py-[56px] text-center">
      <span className="size-[48px] rounded-full bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)] flex items-center justify-center">
        <MaskIcon src={icon} size={24} />
      </span>
      <div className="flex flex-col gap-[4px] max-w-[440px]">
        <p className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">{title}</p>
        <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">{children}</p>
      </div>
      {(action || secondary || watchHow) && (
        <div className="flex flex-wrap items-center justify-center gap-[8px]">
          {action && (
            <WebButton onClick={action.onClick}>
              {action.icon && <MaskIcon src={action.icon} size={16} />}
              {action.label}
            </WebButton>
          )}
          {secondary && <WebButton variant="secondary" onClick={secondary.onClick}>{secondary.label}</WebButton>}
          {watchHow && (
            <a href={VIDEOS_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center h-[40px] px-[12px] rounded-[8px] font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-brand)] hover:bg-[var(--color-bg-hover)]">
              Watch how (1 min)
            </a>
          )}
        </div>
      )}
    </div>
  );
}
