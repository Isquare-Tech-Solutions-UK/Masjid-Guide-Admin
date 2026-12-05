'use client';

import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import MaskIcon from '@/components/ui/MaskIcon';
import WebButton from '@/components/ui/WebButton';
import { getAdminNotifications, markAllNotificationsRead, type AdminNotifications } from '@/lib/api/notifications';
import { messageOf, withRequestRef } from '@/lib/api/errors';
import NotificationRow from './NotificationRow';

interface NotificationsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  /** Tells the top bar how many are unread, for its dot. */
  onUnread: (count: number) => void;
}

/**
 * Notifications panel (Figma 11.01), sliding in from the right: failed
 * donations, missing prayer times, campaign milestones and reminders sent.
 * Kept for 30 days. "Mark all as read" is for this admin only.
 */
export default function NotificationsPanel({ isOpen, onClose, onUnread }: NotificationsPanelProps) {
  const [data, setData] = useState<AdminNotifications | null>(null);
  const [error, setError] = useState<string>();
  const [marking, setMarking] = useState(false);
  const [shown, setShown] = useState(false);

  const show = useCallback((next: AdminNotifications) => {
    setData(next);
    onUnread(next.unread);
  }, [onUnread]);

  const load = useCallback(() => {
    setError(undefined);
    getAdminNotifications().then(show).catch((err: unknown) => setError(withRequestRef(messageOf(err, 'Notifications couldn’t be loaded.'), err)));
  }, [show]);

  // The dot shows from the start; the list refreshes each time the panel opens.
  useEffect(load, [load]);
  useEffect(() => {
    if (!isOpen) {
      setShown(false);
      return;
    }
    load();
    const raf = requestAnimationFrame(() => setShown(true));
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, load, onClose]);

  const markAll = async () => {
    setMarking(true);
    try {
      show(await markAllNotificationsRead());
    } catch (err) {
      setError(withRequestRef(messageOf(err, 'That didn’t work. Try again.'), err));
    } finally {
      setMarking(false);
    }
  };

  if (!isOpen) return null;
  const hasStoredUnread = data?.items.some((n) => n.unread && n.kind !== 'prayer_times_missing');

  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className={`absolute inset-0 bg-[rgba(13,13,18,0.32)] transition-opacity duration-200 ${shown ? 'opacity-100' : 'opacity-0'}`} onClick={onClose} aria-hidden="true" />
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Notifications"
        className={`relative h-full w-full max-w-[440px] bg-[var(--color-bg-surface)] flex flex-col shadow-[-4px_0_24px_rgba(13,13,18,0.1)] transition-transform duration-200 ${shown ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <header className="flex items-center gap-[12px] px-[24px] py-[20px] border-b border-[var(--color-border-default)]">
          <div className="flex-1 min-w-0">
            <h2 className="font-urbanist font-semibold text-[20px] leading-[28px] text-[var(--color-text-primary)]">Notifications</h2>
            <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">
              {data && data.unread > 0 ? `${data.unread} unread` : 'You’re all caught up'}
            </p>
          </div>
          {hasStoredUnread && <WebButton variant="ghost" size="sm" onClick={markAll} isLoading={marking}>Mark all as read</WebButton>}
          <button type="button" onClick={onClose} aria-label="Close" className="size-[36px] shrink-0 flex items-center justify-center rounded-full text-[var(--color-icon-secondary)] hover:bg-[var(--color-bg-hover)]">
            <MaskIcon src="/icons/ui/close.svg" size={20} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto">
          {error ? (
            <div className="flex flex-col items-start gap-[12px] p-[24px]">
              <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">{error}</p>
              <WebButton variant="secondary" size="sm" onClick={load}>Try again</WebButton>
            </div>
          ) : !data ? (
            <div className="flex flex-col gap-[12px] p-[24px]" aria-busy="true" aria-label="Loading">
              {[0, 1, 2].map((i) => <div key={i} className="h-[72px] rounded-[12px] bg-[var(--color-bg-surface-subtle)] animate-pulse" />)}
            </div>
          ) : data.items.length === 0 ? (
            <div className="flex flex-col items-center gap-[8px] px-[24px] py-[64px] text-center">
              <span className="size-[48px] rounded-full bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)] flex items-center justify-center">
                <MaskIcon src="/icons/nav/notification.svg" size={24} />
              </span>
              <p className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">Nothing new</p>
              <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)] max-w-[300px]">
                We’ll let you know here when a donation fails, a campaign hits a milestone or prayer times run out.
              </p>
            </div>
          ) : (
            <ul>
              {data.items.map((n) => <NotificationRow key={n.id} notification={n} onNavigate={onClose} />)}
            </ul>
          )}
        </div>

        <footer className="px-[24px] py-[12px] border-t border-[var(--color-border-default)] font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">
          Notifications are kept for 30 days.
        </footer>
      </section>
    </div>,
    document.body
  );
}
