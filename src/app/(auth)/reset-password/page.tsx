'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import AccessLayout, { AccessHeading, IconWell, TipCard } from '@/components/auth/AccessLayout';
import ResetEmailSent from '@/components/auth/ResetEmailSent';
import WebField from '@/components/ui/WebField';
import WebButton, { WebLinkButton } from '@/components/ui/WebButton';
import { checkResetLinkApi, forgotPasswordApi, resetPasswordApi, type ResetLinkInfo } from '@/lib/api/auth';
import { ApiError } from '@/lib/api/client';
import { fieldError, messageOf, withRequestRef } from '@/lib/api/errors';

/**
 * Where password reset and invitation emails land:
 * https://admin.masjidguide.com/reset-password?token=...
 * Figma 01.06 · Set new password and 01.07 · Reset link expired.
 */
export default function ResetPasswordPage() {
  return (
    <AccessLayout>
      <Suspense fallback={null}>
        <ResetPassword />
      </Suspense>
    </AccessLayout>
  );
}

type LinkState =
  | { kind: 'checking' }
  | { kind: 'ready'; link: ResetLinkInfo }
  | { kind: 'expired'; email?: string }
  | { kind: 'error'; message: string };

function ResetPassword() {
  const token = useSearchParams().get('token') ?? '';
  const [state, setState] = useState<LinkState>(token ? { kind: 'checking' } : { kind: 'expired' });
  const [done, setDone] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    checkResetLinkApi(token)
      .then((res) => {
        if (cancelled) return;
        const link = res.data;
        setState(link.expired ? { kind: 'expired', email: link.email } : { kind: 'ready', link });
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.code === 'TOKEN_EXPIRED') setState({ kind: 'expired' });
        else setState({ kind: 'error', message: withRequestRef(messageOf(err, 'We couldn’t open this link. Please try again.'), err) });
      });
    return () => { cancelled = true; };
  }, [token]);

  if (sentTo) return <ResetEmailSent email={sentTo} />;
  if (done) return <PasswordSaved />;

  switch (state.kind) {
    case 'checking':
      return <div className="h-[200px] w-full" aria-busy="true" />;
    case 'error':
      return (
        <>
          <AccessHeading title="Something went wrong">{state.message}</AccessHeading>
          <WebButton onClick={() => window.location.reload()}>Try again</WebButton>
        </>
      );
    case 'expired':
      return <LinkExpired email={state.email} onSent={setSentTo} />;
    case 'ready':
      return <NewPasswordForm token={token} link={state.link} onDone={() => setDone(true)} onExpired={() => setState({ kind: 'expired', email: state.link.email })} />;
  }
}

function NewPasswordForm({ token, link, onDone, onExpired }: { token: string; link: ResetLinkInfo; onDone: () => void; onExpired: () => void }) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string>();
  const [isLoading, setIsLoading] = useState(false);

  const rules = [
    { label: 'At least 8 characters', met: password.length >= 8 },
    { label: 'Includes a number', met: /\d/.test(password) },
    { label: 'Both passwords match', met: confirm.length > 0 && password === confirm },
  ];
  const allMet = rules.every((r) => r.met);
  const mismatch = confirm.length > 0 && confirm.length >= password.length && password !== confirm;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allMet) return;
    setIsLoading(true);
    setError(undefined);
    try {
      await resetPasswordApi(token, password);
      onDone();
    } catch (err) {
      if (err instanceof ApiError && err.code === 'TOKEN_EXPIRED') {
        onExpired();
        return;
      }
      setError(fieldError(err, 'newPassword') ?? withRequestRef(messageOf(err, 'We couldn’t save the password. Please try again.'), err));
    } finally {
      setIsLoading(false);
    }
  };

  const invite = link.purpose === 'invite';
  return (
    <>
      <AccessHeading title={invite ? 'Choose your password' : 'Choose a new password'}>
        {invite ? `For ${link.email}. You’ll use it to sign in to Admin.` : `For ${link.email}. Use something you haven’t used before.`}
      </AccessHeading>
      <form onSubmit={submit} noValidate className="flex flex-col gap-[16px] w-full">
        <WebField
          label="New password"
          type="password"
          value={password}
          onChange={(e) => { setPassword(e.target.value); setError(undefined); }}
          helper="At least 8 characters"
          error={error}
          autoComplete="new-password"
          autoFocus
        />
        <WebField
          label="Type it again"
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={mismatch ? 'The two passwords don’t match' : undefined}
          autoComplete="new-password"
        />
        <ul className="flex flex-col gap-[12px] p-[16px] rounded-[16px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
          {rules.map((rule) => (
            <li key={rule.label} className="flex items-center gap-[8px]">
              <span
                className={`size-[18px] rounded-full flex items-center justify-center shrink-0 ${rule.met ? 'bg-[var(--color-bg-brand)]' : 'bg-[var(--color-bg-disabled)]'}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/icons/access/check-12.svg" alt="" width={12} height={12} />
              </span>
              <span className={`font-inter text-[13px] leading-[18px] ${rule.met ? 'text-[var(--color-text-primary)]' : 'text-[var(--color-text-tertiary)]'}`}>
                {rule.label}
                <span className="sr-only">{rule.met ? ' (done)' : ' (not yet)'}</span>
              </span>
            </li>
          ))}
        </ul>
        <WebButton type="submit" fullWidth disabled={!allMet} isLoading={isLoading}>
          {invite ? 'Save password' : 'Save new password'}
        </WebButton>
      </form>
    </>
  );
}

function LinkExpired({ email, onSent }: { email?: string; onSent: (email: string) => void }) {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();

  const sendNew = async () => {
    if (!email) return;
    setSending(true);
    setError(undefined);
    try {
      await forgotPasswordApi(email);
      onSent(email);
    } catch (err) {
      setError(withRequestRef(messageOf(err, 'We couldn’t send a new link. Please try again.'), err));
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <IconWell icon="/icons/access/clock.svg" />
      <AccessHeading title="This link has expired">
        {email
          ? `Reset links work for 30 minutes. Send a new one to ${email} and use it straight away.`
          : 'Reset links work for 30 minutes. Ask for a new one and use it straight away.'}
      </AccessHeading>
      <TipCard title="Sent more than one?">
        Only the newest link works. Older links stop working as soon as a new one is sent.
      </TipCard>
      {error && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{error}</p>}
      <div className="flex flex-wrap gap-[12px]">
        {email ? (
          <WebButton onClick={sendNew} isLoading={sending}>Send a new link</WebButton>
        ) : (
          <WebLinkButton href="/forgot-password">Send a new link</WebLinkButton>
        )}
        <WebLinkButton href="/login" variant="ghost">Back to sign in</WebLinkButton>
      </div>
    </>
  );
}

function PasswordSaved() {
  return (
    <>
      <IconWell icon="/icons/access/lock.svg" />
      <AccessHeading title="Password saved">
        You can sign in with your new password now. Any other devices signed in to this account have been signed out.
      </AccessHeading>
      <WebLinkButton href="/login">Go to sign in</WebLinkButton>
    </>
  );
}
