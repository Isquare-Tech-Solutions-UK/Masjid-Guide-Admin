import { masjidNow, parseServerTime } from '@/lib/masjid-time';
import Link from 'next/link';
import MaskIcon from '@/components/ui/MaskIcon';
import type { AdminNotification } from '@/lib/api/notifications';

const BRAND = 'bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)]';
const LOOKS: Record<string, { icon: string; tone: string }> = {
  donation_failed: { icon: '/icons/line/danger.svg', tone: 'bg-[var(--color-bg-danger-subtle)] text-[var(--color-text-danger)]' },
  prayer_times_missing: { icon: '/icons/islamic/salah.svg', tone: 'bg-[var(--color-bg-warning-subtle)] text-[var(--color-text-gold)]' },
  campaign_milestone: { icon: '/icons/islamic/charity.svg', tone: BRAND },
  reminder_sent: { icon: '/icons/line/calendar.svg', tone: BRAND },
  payout_sent: { icon: '/icons/line/wallet-2.svg', tone: BRAND },
};
const FALLBACK = { icon: '/icons/line/notification.svg', tone: BRAND };

/** Where a row's link goes, from what it is about. */
function hrefOf(n: AdminNotification): string | null {
  if (n.kind === 'campaign_milestone' && n.refId) return `/campaigns/${n.refId}`;
  if (n.kind === 'donation_failed' || n.kind === 'payout_sent') return '/campaigns';
  if (n.kind === 'reminder_sent') return '/events';
  return null;
}

/** "10 min ago", "3 h ago", "Today", "08:30", "Yesterday", "12 Nov". */
export function timeAgo(iso: string, now = masjidNow()): string {
  // Both in masjid time (MG-218): the line reads the same for an admin abroad.
  const then = parseServerTime(iso);
  const mins = Math.floor((now.getTime() - then.getTime()) / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  if (then.toDateString() === now.toDateString()) return then.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (then.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return then.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

/**
 * One notification (Figma 11.01): icon well, title with an unread dot,
 * detail, then the time and an optional action. Unread rows sit on the canvas grey.
 */
export default function NotificationRow({ notification: n, onNavigate }: { notification: AdminNotification; onNavigate: () => void }) {
  const look = LOOKS[n.kind] ?? FALLBACK;
  const href = hrefOf(n);
  const title = <span className="flex-1 min-w-0 font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)] break-words">{n.title}</span>;
  return (
    <li className={`flex items-start gap-[12px] px-[20px] py-[14px] border-t border-[var(--color-border-default)] ${n.unread ? 'bg-[var(--color-bg-canvas)]' : 'bg-[var(--color-bg-surface)]'}`}>
      <span className={`shrink-0 p-[8px] rounded-[12px] flex ${look.tone}`}>
        <MaskIcon src={look.icon} size={18} />
      </span>
      <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
        <div className="flex items-center gap-[8px]">
          {href ? <Link href={href} onClick={onNavigate} className="flex-1 min-w-0 hover:underline">{title}</Link> : title}
          {n.unread && <span className="size-[8px] shrink-0 rounded-full bg-[var(--color-bg-brand)]" aria-label="Unread" />}
        </div>
        {n.body && <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)] break-words">{n.body}</p>}
        <div className="flex items-center gap-[12px]">
          <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)] whitespace-nowrap">
            {n.kind === 'prayer_times_missing' ? 'Today' : timeAgo(n.createdAt)}
          </p>
          {n.action === 'upload_prayer_times' && (
            <Link
              href="/prayer-management"
              onClick={onNavigate}
              className="h-[32px] px-[12px] inline-flex items-center rounded-[8px] bg-[var(--color-bg-brand-subtle)] font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-brand)] whitespace-nowrap hover:bg-[#e0f2e6] transition-colors"
            >
              Upload now
            </Link>
          )}
        </div>
      </div>
    </li>
  );
}
