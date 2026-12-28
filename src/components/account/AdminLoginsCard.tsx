import Card from '@/components/ui/Card';
import WebButton from '@/components/ui/WebButton';
import type { AccountAdmin } from '@/types/account';
import AdminRow from './AdminRow';

interface AdminLoginsCardProps {
  admins: AccountAdmin[];
  /** The signed-in admin is an owner. */
  canManage: boolean;
  busyId?: string;
  onInvite: () => void;
  onRemove: (admin: AccountAdmin) => void;
  onResend: (admin: AccountAdmin) => void;
  onRole: (admin: AccountAdmin, role: AccountAdmin['role']) => void;
}

/**
 * Admin logins (Figma 11.04, roles MG-223): everyone who can sign in. Owners
 * also connect Stripe, change bank details and manage admins; admins run
 * everything else.
 */
export default function AdminLoginsCard({ admins, canManage, busyId, onInvite, onRemove, onResend, onRole }: AdminLoginsCardProps) {
  return (
    <Card
      title="Admin logins"
      subtitle="People who can sign in to this dashboard. Owners can also connect Stripe, change bank details and add or remove admins. Admins can do everything else."
    >
      <ul className="flex flex-col gap-[12px]">
        {admins.map((a) => (
          <AdminRow
            key={a.id}
            admin={a}
            canManage={canManage}
            busy={busyId === a.id}
            onRemove={() => onRemove(a)}
            onResend={() => onResend(a)}
            onRole={(role) => onRole(a, role)}
          />
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-[12px]">
        <p className="flex-1 min-w-[200px] font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">
          {!canManage
            ? 'Only an owner can add or remove admins. Ask one of the owners above.'
            : admins.length > 1 ? 'Removing someone signs them out straight away. A masjid always keeps at least one owner.' : 'Add a second admin so someone else can help, or take over.'}
        </p>
        {canManage && <WebButton size="sm" onClick={onInvite}>Invite an admin</WebButton>}
      </div>
    </Card>
  );
}
