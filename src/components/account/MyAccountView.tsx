'use client';

import { useCallback, useEffect, useState } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import WebButton from '@/components/ui/WebButton';
import Toast from '@/components/ui/Toast';
import { useAuth } from '@/contexts/AuthContext';
import { cancelEmailChange, changeAdminRole, changePassword, getAccount, inviteAdmin, removeAdmin, resendEmailConfirmation, resendInvite, restoreInvite, saveDetails } from '@/lib/api/account';
import { fieldError, messageOf, withRequestRef } from '@/lib/api/errors';
import { signedInAt } from '@/lib/session-preference';
import type { Account, AccountAdmin, AccountDetails, MasjidRole } from '@/types/account';
import DetailsCard, { type DetailErrors } from './DetailsCard';
import PasswordCard from './PasswordCard';
import AdminLoginsCard from './AdminLoginsCard';
import InviteAdminModal from './InviteAdminModal';
import RemoveAdminModal from './RemoveAdminModal';
import { HandoverCard, SignOutCard } from './SideCards';

interface ToastState {
  message: string;
  action?: { label: string; onClick: () => void };
  tone?: 'success' | 'error';
}

/** My account (Figma 11.03 to 11.11): your details, password, the admins of this masjid, and sign out. */
export default function MyAccountView() {
  const { masjid, logout, updateUser } = useAuth();
  const [account, setAccount] = useState<Account | null>(null);
  const [loadError, setLoadError] = useState<string>();
  const [toast, setToast] = useState<ToastState | null>(null);
  const [inviting, setInviting] = useState(false);
  const [removing, setRemoving] = useState<AccountAdmin | null>(null);
  const [busyId, setBusyId] = useState<string>();
  const [since, setSince] = useState<Date | null>(null);
  const masjidName = masjid?.name ?? 'your masjid';

  const load = useCallback(() => {
    getAccount().then(setAccount).catch((err: unknown) => setLoadError(withRequestRef(messageOf(err, 'Your account couldn’t be loaded.'), err)));
  }, []);
  useEffect(load, [load]);
  useEffect(() => setSince(signedInAt()), []);
  const clearToast = useCallback(() => setToast(null), []);
  const fail = (err: unknown, fallback: string) => setToast({ message: fieldError(err, 'id') ?? withRequestRef(messageOf(err, fallback), err), tone: 'error' });

  const onSaveDetails = async (d: AccountDetails): Promise<DetailErrors | void> => {
    try {
      const next = await saveDetails(d);
      const emailChanged = next.me.pendingEmail !== null && next.me.pendingEmail !== account?.me.pendingEmail;
      const changeDropped = next.me.pendingEmail === null && !!account?.me.pendingEmail;
      setAccount(next);
      updateUser({ fullName: next.me.fullName, email: next.me.email });
      setToast({ message: emailChanged ? `Details saved · Check ${next.me.pendingEmail} to confirm it` : changeDropped ? 'Details saved · Email change cancelled' : 'Details saved' });
    } catch (err) {
      const errors: DetailErrors = { fullName: fieldError(err, 'fullName'), mobile: fieldError(err, 'mobile'), email: fieldError(err, 'email') };
      if (errors.fullName || errors.mobile || errors.email) return errors;
      fail(err, 'Your details couldn’t be saved. Try again.');
    }
  };

  const onResendEmail = async () => {
    try {
      const next = await resendEmailConfirmation();
      setAccount(next);
      setToast({ message: `Link sent again to ${next.me.pendingEmail ?? 'your new email'} · The old link no longer works` });
    } catch (err) {
      fail(err, 'The link couldn’t be sent. Try again.');
    }
  };

  const onCancelEmail = async () => {
    try {
      const next = await cancelEmailChange();
      setAccount(next);
      setToast({ message: `Email change cancelled · You still sign in with ${next.me.email}` });
    } catch (err) {
      fail(err, 'The change couldn’t be cancelled. Try again.');
    }
  };

  const onChangePassword = async (current: string, next: string) => {
    try {
      await changePassword(current, next);
      setToast({ message: 'Password changed · Other devices are signed out' });
    } catch (err) {
      const errors = { currentPassword: fieldError(err, 'currentPassword'), newPassword: fieldError(err, 'newPassword') };
      if (errors.currentPassword || errors.newPassword) return errors;
      fail(err, 'Your password couldn’t be changed. Try again.');
    }
  };

  const onInvite = async (fullName: string, email: string, role: MasjidRole) => {
    try {
      const next = await inviteAdmin(fullName, email, role);
      setAccount(next);
      const added = next.invited;
      setToast(added?.existingLogin
        ? { message: `${added.fullName} added · They already have a login, so they can sign in and switch to ${masjidName}` }
        : { message: `Invite sent to ${email} · The link works for 7 days` });
    } catch (err) {
      const errors = { fullName: fieldError(err, 'fullName'), email: fieldError(err, 'email') };
      if (errors.fullName || errors.email) return errors;
      return { form: withRequestRef(messageOf(err, 'The invite couldn’t be sent. Try again.'), err) };
    }
  };

  const onResend = async (a: AccountAdmin) => {
    setBusyId(a.id);
    try {
      setAccount(await resendInvite(a.id));
      setToast({ message: `Invite sent again to ${a.email} · The new link works for 7 days` });
    } catch (err) {
      fail(err, 'The invite couldn’t be sent. Try again.');
    } finally {
      setBusyId(undefined);
    }
  };

  const onRole = async (a: AccountAdmin, role: MasjidRole) => {
    setBusyId(a.id);
    try {
      const next = await changeAdminRole(a.id, role);
      setAccount(next);
      if (a.you) updateUser({ masjidRole: next.me.role });
      setToast({ message: role === 'owner' ? `${a.fullName} is now an owner` : a.you ? 'You’re now an admin' : `${a.fullName} is now an admin` });
    } catch (err) {
      setToast({ message: fieldError(err, 'role') ?? withRequestRef(messageOf(err, 'That role couldn’t be changed. Try again.'), err), tone: 'error' });
    } finally {
      setBusyId(undefined);
    }
  };

  const undoCancel = async (a: AccountAdmin) => {
    try {
      setAccount(await restoreInvite(a.id));
      setToast({ message: `Invite for ${a.fullName} brought back` });
    } catch (err) {
      fail(err, 'The invite couldn’t be brought back. Send a new one instead.');
    }
  };

  const remove = async (a: AccountAdmin) => {
    setBusyId(a.id);
    try {
      setAccount(await removeAdmin(a.id));
      setRemoving(null);
      setToast(a.status === 'active'
        ? { message: `${a.fullName} removed · They’re signed out` }
        : { message: 'Invite cancelled · The link no longer works', action: { label: 'Undo', onClick: () => undoCancel(a) } });
    } catch (err) {
      setRemoving(null);
      fail(err, 'That admin couldn’t be removed. Try again.');
    } finally {
      setBusyId(undefined);
    }
  };

  return (
    <div className="flex flex-col gap-[24px]">
      <PageHeader eyebrow="Home  /  My account" title="My account" subtitle="Your own login details. Every admin has their own login." />

      {loadError ? (
        <div className="flex flex-col items-start gap-[12px] p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
          <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">{loadError}</p>
          <WebButton variant="secondary" size="sm" onClick={() => { setLoadError(undefined); load(); }}>Try again</WebButton>
        </div>
      ) : !account ? (
        <div className="flex flex-col gap-[24px]" aria-busy="true" aria-label="Loading">
          {[300, 220, 260].map((h) => <div key={h} className="rounded-[20px] bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] animate-pulse" style={{ height: h }} />)}
        </div>
      ) : (
        <div className="flex flex-wrap items-start gap-[24px]">
          <div className="flex-[2_1_560px] min-w-0 flex flex-col gap-[24px]">
            <DetailsCard
              key={`${account.me.email}|${account.me.pendingEmail ?? ''}`}
              me={account.me}
              onSave={onSaveDetails}
              onResendEmail={onResendEmail}
              onCancelEmail={onCancelEmail}
            />
            <PasswordCard onChange={onChangePassword} />
            <AdminLoginsCard
              admins={account.admins}
              canManage={account.me.role === 'owner'}
              busyId={busyId}
              onInvite={() => setInviting(true)}
              onRemove={(a) => (a.status === 'active' ? setRemoving(a) : remove(a))}
              onResend={onResend}
              onRole={onRole}
            />
          </div>
          <div className="flex-[1_1_320px] max-w-full lg:max-w-[420px] flex flex-col gap-[24px]">
            <HandoverCard />
            <SignOutCard since={since} onSignOut={logout} />
          </div>
        </div>
      )}

      <InviteAdminModal isOpen={inviting} masjidName={masjidName} onClose={() => setInviting(false)} onInvite={onInvite} />
      <RemoveAdminModal admin={removing} masjidName={masjidName} onClose={() => setRemoving(null)} onConfirm={remove} />
      <Toast message={toast?.message ?? null} action={toast?.action} tone={toast?.tone} duration={toast?.action ? 8000 : 5000} onDone={clearToast} />
    </div>
  );
}
