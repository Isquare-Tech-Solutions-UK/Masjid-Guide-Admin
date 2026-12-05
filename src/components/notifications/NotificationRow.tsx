import Link from 'next/link';
import MaskIcon from '@/components/ui/MaskIcon';
import { webButtonClass } from '@/components/ui/WebButton';
import type { AdminNotification } from '@/lib/api/notifications';

const LOOKS: Record<string, { icon: string; tone: string }> = {
  donation_failed: { icon: '/icons/ui/danger.svg', tone: 'bg-[var(--color-bg-danger-subtle)] text-[var(--color-text-danger)]' },
  prayer_times_missing: { icon: '/icons/nav/salah.svg', tone: 'bg-[var(--color-bg-gold-subtle)] text-[var(--color-text-gold)]' },
  campaign_milestone: { icon: '/icons/nav/charity.svg', tone: 'bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)]' },
  reminder_sent: { icon: '/icons/nav/calendar.svg', tone: 'bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)]' },
};
const FALLBACK = { icon: '/icons/nav/notification.svg', tone: 'bg-[var(--color-bg-surface-subtle)] text-[var(--color-text-secondary)]' };

/** Where a row's link goes, from what it is about. */
function hrefOf(n: AdminNotification): string | null {
  if (n.kind === 'campaign_milestone' && n.refId) return `/campaigns/${n.refId}`;
  if (n.kind === 'donation_failed') return '/campaigns';
  if (n.kind === 'reminder_sent') return '/events';
  return null;
}

/** "Just now", "5 min ago", "3 h ago", "Yesterday", "12 Nov". */
export function timeAgo(iso: string, now = new Date()): string {
  const then = new Date(iso);
  const mins = Math.floor((now.getTime() - then.getTime()) / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  if (mins < 24 * 60) return `${Math.floor(mins / 60)} h ago`;
  if (mins < 48 * 60) return 'Yesterday';
  return then.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

/** One notification (Figma 11.01): icon, title, detail, time, unread dot and an optional action. */
export default function NotificationRow({ notification: n, onNavigate }: { notification: AdminNotification; onNavigate: () => void }) {
  const look = LOOKS[n.kind] ?? FALLBACK;
  const href = hrefOf(n);
  const title = <p className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)] break-words">{n.title}</p>;
  return (
    <li className={`relative flex items-start gap-[12px] px-[24px] py-[16px] border-b border-[var(--color-border-default)] last:border-0 ${n.unread ? 'bg-[var(--color-bg-brand-subtle)]/40' : ''}`}>
      <span className={`size-[36px] shrink-0 rounded-full flex items-center justify-center ${look.tone}`}>
        <MaskIcon src={look.icon} size={18} />
      </span>
      <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
        {href ? <Link href={href} onClick={onNavigate} className="hover:underline">{title}</Link> : title}
        {n.body && <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)] break-words">{n.body}</p>}
        <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{n.kind === 'prayer_times_missing' ? 'Needs doing' : timeAgo(n.createdAt)}</p>
        {n.action === 'upload_prayer_times' && (
          <div className="pt-[4px]">
            <Link href="/prayer-management" onClick={onNavigate} className={webButtonClass({ size: 'sm' })}>Upload now</Link>
          </div>
        )}
      </div>
      {n.unread && <span className="size-[8px] shrink-0 mt-[6px] rounded-full bg-[var(--color-status-unread)]" aria-label="Unread" />}
    </li>
  );
}
