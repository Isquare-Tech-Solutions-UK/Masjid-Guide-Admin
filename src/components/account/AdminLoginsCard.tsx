import Card from '@/components/ui/Card';
import WebButton from '@/components/ui/WebButton';
import type { AccountAdmin } from '@/types/account';
import AdminRow from './AdminRow';

interface AdminLoginsCardProps {
  admins: AccountAdmin[];
  busyId?: string;
  onInvite: () => void;
  onRemove: (admin: AccountAdmin) => void;
  onResend: (admin: AccountAdmin) => void;
}

/** Admin logins (Figma 11.04): everyone who can sign in, all with the same access. */
export default function AdminLoginsCard({ admins, busyId, onInvite, onRemove, onResend }: AdminLoginsCardProps) {
  return (
    <Card title="Admin logins" subtitle="People who can sign in to this dashboard. Everyone has the same access, with no roles or permissions to set up.">
      <ul className="flex flex-col gap-[12px]">
        {admins.map((a) => (
          <AdminRow key={a.id} admin={a} busy={busyId === a.id} onRemove={() => onRemove(a)} onResend={() => onResend(a)} />
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-[12px]">
        <p className="flex-1 min-w-[200px] font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">
          {admins.length > 1 ? 'Removing someone signs them out straight away.' : 'Add a second admin so someone else can help, or take over.'}
        </p>
        <WebButton size="sm" onClick={onInvite}>Invite an admin</WebButton>
      </div>
    </Card>
  );
}
