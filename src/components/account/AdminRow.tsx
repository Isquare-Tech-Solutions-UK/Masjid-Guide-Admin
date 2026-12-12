import { masjidNow, parseServerTime } from '@/lib/masjid-time';
import Badge from '@/components/ui/Badge';
import WebButton from '@/components/ui/WebButton';
import type { AccountAdmin } from '@/types/account';

/** "2 days ago", "yesterday", "today". */
export function daysAgo(iso: string, now = masjidNow()): string {
  const day = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const days = Math.round((day(now) - day(parseServerTime(iso))) / 86_400_000);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 60) return `${days} days ago`;
  return parseServerTime(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

function initials(name: string): string {
  return name.split(/\s+/).filter(Boolean).map((p) => p[0]).join('').toUpperCase().slice(0, 2) || '?';
}

function lineOf(a: AccountAdmin): string {
  if (a.status === 'invited' && a.invitedAt) return `${a.email} · invited ${daysAgo(a.invitedAt)}`;
  if (a.status === 'expired') return `${a.email} · invite link expired`;
  if (!a.you && a.lastLoginAt) return `${a.email} · last signed in ${daysAgo(a.lastLoginAt)}`;
  return a.email;
}

interface AdminRowProps {
  admin: AccountAdmin;
  onRemove: () => void;
  onResend: () => void;
  busy?: boolean;
}

/** One person in Admin logins (Figma 11.04): avatar, name, email line, status and actions. */
export default function AdminRow({ admin, onRemove, onResend, busy }: AdminRowProps) {
  const pending = admin.status !== 'active';
  return (
    <li className="flex flex-wrap items-center gap-[12px] p-[12px] rounded-[12px] border border-[var(--color-border-default)]">
      <span
        className={`size-[36px] shrink-0 rounded-full flex items-center justify-center font-inter font-medium text-[13px] leading-[18px] ${
          pending ? 'bg-[var(--color-bg-surface-subtle)] text-[var(--color-text-secondary)]' : 'bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)]'
        }`}
        aria-hidden="true"
      >
        {initials(admin.fullName)}
      </span>
      <div className="flex-1 min-w-[180px] flex flex-col gap-[2px]">
        <p className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)] break-words">{admin.fullName}</p>
        <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-secondary)] break-all">{lineOf(admin)}</p>
      </div>
      {admin.you ? (
        <Badge label="You" />
      ) : (
        <div className="flex items-center gap-[4px]">
          {admin.status === 'active' && <Badge label="Active" />}
          {admin.status === 'invited' && <Badge label="Invite sent" tone="gold" />}
          {admin.status === 'expired' && <Badge label="Link expired" tone="danger" />}
          {pending && <WebButton variant="ghost" size="sm" onClick={onResend} disabled={busy}>Resend</WebButton>}
          <WebButton variant="ghost" size="sm" onClick={onRemove} disabled={busy}>{pending ? 'Cancel invite' : 'Remove'}</WebButton>
        </div>
      )}
    </li>
  );
}
