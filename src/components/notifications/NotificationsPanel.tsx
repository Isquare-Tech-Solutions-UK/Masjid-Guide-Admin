'use client';

import { useCallback, useEffect, useState, type RefObject } from 'react';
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
  /** The bell and the panel together: a click outside it closes the panel. */
  containerRef: RefObject<HTMLElement | null>;
}

/**
 * Notifications panel (Figma 11.01): a card that drops down under the bell,
 * listing failed donations, missing prayer times, campaign milestones,
 * reminders sent and payouts. Kept for 30 days. "Mark all as read" is for
 * this admin only.
 */
export default function NotificationsPanel({ isOpen, onClose, onUnread, containerRef }: NotificationsPanelProps) {
  const [data, setData] = useState<AdminNotifications | null>(null);
  const [error, setError] = useState<string>();
  const [marking, setMarking] = useState(false);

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
    if (!isOpen) return;
    load();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    const onDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [isOpen, load, onClose, containerRef]);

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

  return (
    <section
      role="dialog"
      aria-label="Notifications"
      className="absolute top-full right-[20px] mt-[6px] z-50 w-[420px] max-w-[calc(100vw-32px)] max-h-[calc(100vh-88px)] flex flex-col overflow-hidden rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] shadow-[0_-4px_24px_rgba(13,13,18,0.1)] animate-[popover-in_160ms_ease-out]"
    >
      <header className="flex items-center gap-[8px] px-[20px] py-[16px]">
        <h2 className="flex-1 min-w-0 font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">Notifications</h2>
        {hasStoredUnread && (
          <button
            type="button"
            onClick={markAll}
            disabled={marking}
            className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-brand)] whitespace-nowrap hover:underline disabled:opacity-60"
          >
            Mark all as read
          </button>
        )}
      </header>

      <div className="flex-1 min-h-0 overflow-y-auto">
        {error ? (
          <div className="flex flex-col items-start gap-[12px] px-[20px] py-[16px] border-t border-[var(--color-border-default)]">
            <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">{error}</p>
            <WebButton variant="secondary" size="sm" onClick={load}>Try again</WebButton>
          </div>
        ) : !data ? (
          <div className="flex flex-col gap-[8px] px-[20px] py-[14px] border-t border-[var(--color-border-default)]" aria-busy="true" aria-label="Loading">
            {[0, 1, 2].map((i) => <div key={i} className="h-[64px] rounded-[12px] bg-[var(--color-bg-canvas)] animate-pulse" />)}
          </div>
        ) : data.items.length === 0 ? (
          <div className="flex flex-col items-center gap-[8px] px-[20px] py-[40px] text-center border-t border-[var(--color-border-default)]">
            <span className="p-[10px] rounded-[12px] bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)] flex">
              <MaskIcon src="/icons/line/notification.svg" size={20} />
            </span>
            <p className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">You’re all caught up</p>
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

      <footer className="px-[20px] py-[12px] border-t border-[var(--color-border-default)] text-center font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">
        You’ll see notices here for 30 days
      </footer>
    </section>
  );
}
