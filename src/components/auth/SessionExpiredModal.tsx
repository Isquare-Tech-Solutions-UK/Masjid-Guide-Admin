'use client';

import { useState } from 'react';
import Link from 'next/link';
import WebModal from '@/components/ui/WebModal';
import PasswordField from '@/components/ui/PasswordField';
import WebField from '@/components/ui/WebField';
import WebButton from '@/components/ui/WebButton';
import { useAuth } from '@/contexts/AuthContext';
import { fieldError, messageOf, withRequestRef } from '@/lib/api/errors';

/**
 * Signed out (Figma 12.10): after 2 hours without activity the session ends.
 * This dialog sits over the page, so anything typed is still there after
 * signing in again.
 */
export default function SessionExpiredModal() {
  const { user, sessionExpired, resumeSession, logout } = useAuth();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  if (!sessionExpired || !user) return null;

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!password) return setError('Enter your password');
    setBusy(true);
    setError(undefined);
    try {
      await resumeSession(user.email, password);
      setPassword('');
    } catch (err) {
      setError(fieldError(err, 'password') ?? withRequestRef(messageOf(err, 'That didn’t work. Check your password and try again.'), err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <WebModal
      isOpen
      onClose={() => undefined}
      hideClose
      size="sm"
      title="You’ve been signed out"
      subtitle="For safety, we sign you out after 2 hours without activity. Sign in again to carry on where you were. Nothing you typed is lost."
      footerNote={<button type="button" onClick={() => logout()} className="font-inter text-[12px] leading-[16px] text-[var(--color-text-brand)] hover:underline">Use a different account</button>}
      actions={<WebButton onClick={() => submit()} isLoading={busy}>Sign in again</WebButton>}
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-[16px]">
        <WebField label="Email" type="email" value={user.email} readOnly autoComplete="username" />
        <PasswordField
          label="Password"
          value={password}
          onChange={(e) => { setPassword(e.target.value); setError(undefined); }}
          error={error}
          autoComplete="current-password"
          autoFocus
        />
        <Link href="/forgot-password" target="_blank" className="self-start font-inter text-[13px] leading-[18px] text-[var(--color-text-brand)] hover:underline">
          Forgot your password?
        </Link>
        <button type="submit" hidden />
      </form>
    </WebModal>
  );
}
