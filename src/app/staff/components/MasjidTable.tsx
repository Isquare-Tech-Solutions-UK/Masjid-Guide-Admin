'use client';

import { useState } from 'react';
import Button from '@/components/ui/Button';
import type { MasjidSummary } from '@/lib/api/staff';

interface MasjidTableProps {
  masjids: MasjidSummary[];
  busyId: string | null;
  onToggleStatus: (masjid: MasjidSummary) => void;
  onResendInvite: (masjid: MasjidSummary, email: string) => void;
}

export default function MasjidTable({ masjids, busyId, onToggleStatus, onResendInvite }: MasjidTableProps) {
  if (masjids.length === 0) {
    return <p className="font-inter text-[14px] text-[var(--neutral-600)]">No masjids yet.</p>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left font-inter text-[14px]">
        <thead>
          <tr className="text-[var(--neutral-600)] border-b border-[var(--border-01)]">
            <th className="py-3 pr-4 font-medium">Masjid</th>
            <th className="py-3 pr-4 font-medium">Address</th>
            <th className="py-3 pr-4 font-medium">Status</th>
            <th className="py-3 pr-4 font-medium">Plan</th>
            <th className="py-3 pr-4 font-medium">Created</th>
            <th className="py-3 font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {masjids.map((masjid) => (
            <MasjidRow
              key={masjid.id}
              masjid={masjid}
              busy={busyId === masjid.id}
              onToggleStatus={() => onToggleStatus(masjid)}
              onResendInvite={(email) => onResendInvite(masjid, email)}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface MasjidRowProps {
  masjid: MasjidSummary;
  busy: boolean;
  onToggleStatus: () => void;
  onResendInvite: (email: string) => void;
}

function MasjidRow({ masjid, busy, onToggleStatus, onResendInvite }: MasjidRowProps) {
  const [inviteEmail, setInviteEmail] = useState<string | null>(null);
  const suspended = masjid.status === 'suspended';

  return (
    <tr className="border-b border-[var(--border-01)] align-top">
      <td className="py-3 pr-4 font-semibold text-[var(--grey-800)]">{masjid.name}</td>
      <td className="py-3 pr-4">{masjid.slug}.masjidguide.com</td>
      <td className="py-3 pr-4">
        <span className={suspended ? 'text-[var(--error)]' : 'text-[var(--brand)]'}>{masjid.status}</span>
      </td>
      <td className="py-3 pr-4">{masjid.plan}</td>
      <td className="py-3 pr-4">{masjid.createdAt?.slice(0, 10)}</td>
      <td className="py-3">
        <div className="flex flex-wrap gap-2 items-center">
          <Button type="button" variant="outline" size="sm" isLoading={busy} onClick={onToggleStatus}>
            {suspended ? 'Reactivate' : 'Suspend'}
          </Button>
          {inviteEmail === null ? (
            <Button type="button" variant="ghost" size="sm" onClick={() => setInviteEmail('')}>
              Resend invite
            </Button>
          ) : (
            <form
              className="flex gap-2 items-center"
              onSubmit={(e) => {
                e.preventDefault();
                if (inviteEmail.trim()) {
                  onResendInvite(inviteEmail.trim());
                  setInviteEmail(null);
                }
              }}
            >
              <input
                type="email"
                required
                placeholder="admin email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                className="form-field h-[36px] text-[14px]"
              />
              <Button type="submit" variant="primary" size="sm" disabled={busy}>
                Send
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => setInviteEmail(null)}>
                Cancel
              </Button>
            </form>
          )}
        </div>
      </td>
    </tr>
  );
}
