'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import AccessLayout, { AccessHeading, IconWell, TipCard } from '@/components/auth/AccessLayout';
import PasswordRules from '@/components/auth/PasswordRules';
import ResetEmailSent from '@/components/auth/ResetEmailSent';
import PasswordField from '@/components/ui/PasswordField';
import WebButton, { WebLinkButton } from '@/components/ui/WebButton';
import { checkResetLinkApi, forgotPasswordApi, renewInviteApi, resetPasswordApi, type ResetLinkInfo } from '@/lib/api/auth';
import { ApiError } from '@/lib/api/client';
import { fieldError, messageOf, withRequestRef } from '@/lib/api/errors';

/**
 * Where password reset and invitation emails land:
 * https://admin.masjidguide.com/reset-password?token=...
 * Figma 01.06 · Set new password and 01.07 · Reset link expired; the other
 * link states (MG-228, MG-231) follow the same layout.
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

type Purpose = ResetLinkInfo['purpose'];

type LinkState =
  | { kind: 'checking' }
  | { kind: 'ready'; link: ResetLinkInfo }
  | { kind: 'expired'; purpose: Purpose; email?: string }
  | { kind: 'used'; purpose: Purpose; email?: string }
  | { kind: 'replaced'; purpose: Purpose; email?: string }
  | { kind: 'invalid' }
  | { kind: 'error'; message: string };

/** The state a link is in, from the check (an older server only says expired or not). */
function stateOf(link: ResetLinkInfo): LinkState {
  const status = link.status ?? (link.expired ? 'expired' : 'ready');
  if (status === 'ready') return { kind: 'ready', link };
  return { kind: status, purpose: link.purpose, email: link.email };
}

/** The state an API refusal means, or null when it isn't about the link. */
function refusalOf(err: unknown, purpose: Purpose, email?: string): LinkState | null {
  if (!(err instanceof ApiError)) return null;
  if (err.code === 'TOKEN_EXPIRED') return { kind: 'expired', purpose, email };
  if (err.code === 'LINK_USED') return { kind: 'used', purpose, email };
  if (err.code === 'LINK_INVALID') return { kind: 'invalid' };
  return null;
}

function ResetPassword() {
  const token = useSearchParams().get('token') ?? '';
  const [state, setState] = useState<LinkState>(token ? { kind: 'checking' } : { kind: 'invalid' });
  const [done, setDone] = useState<Purpose | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [inviteSentTo, setInviteSentTo] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    checkResetLinkApi(token)
      .then((res) => {
        if (!cancelled) setState(stateOf(res.data));
      })
      .catch((err) => {
        if (cancelled) return;
        setState(refusalOf(err, 'reset') ?? { kind: 'error', message: withRequestRef(messageOf(err, 'We couldn’t open this link. Please try again.'), err) });
      });
    return () => { cancelled = true; };
  }, [token]);

  if (sentTo) return <ResetEmailSent email={sentTo} />;
  if (inviteSentTo) return <InviteSent email={inviteSentTo} />;
  if (done) return <PasswordSaved invite={done === 'invite'} />;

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
      return state.purpose === 'invite'
        ? <InviteExpired token={token} email={state.email} onSent={setInviteSentTo} onRefused={setState} />
        : <LinkExpired email={state.email} onSent={setSentTo} />;
    case 'used':
      return <LinkUsed purpose={state.purpose} email={state.email} />;
    case 'replaced':
      return <LinkReplaced purpose={state.purpose} email={state.email} onSent={setSentTo} />;
    case 'invalid':
      return <LinkInvalid />;
    case 'ready':
      return (
        <NewPasswordForm
          token={token}
          link={state.link}
          onDone={() => setDone(state.link.purpose)}
          onRefused={setState}
        />
      );
  }
}

function NewPasswordForm({ token, link, onDone, onRefused }: { token: string; link: ResetLinkInfo; onDone: () => void; onRefused: (s: LinkState) => void }) {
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
      const refused = refusalOf(err, link.purpose, link.email);
      if (refused) {
        onRefused(refused);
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
        {invite ? `For ${link.email}. You’ll use it to sign in to MG Dashboard.` : `For ${link.email}. Use something you haven’t used before.`}
      </AccessHeading>
      <form onSubmit={submit} noValidate className="flex flex-col gap-[16px] w-full">
        <PasswordField
          label="New password"
          value={password}
          onChange={(e) => { setPassword(e.target.value); setError(undefined); }}
          helper="At least 8 characters"
          error={error}
          autoComplete="new-password"
          autoFocus
        />
        <PasswordField
          label="Type it again"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={mismatch ? 'The two passwords don’t match' : undefined}
          autoComplete="new-password"
        />
        <PasswordRules rules={rules} />
        <WebButton type="submit" fullWidth disabled={!allMet} isLoading={isLoading}>
          {invite ? 'Save password' : 'Save new password'}
        </WebButton>
      </form>
    </>
  );
}

/** "Send a new link" for a reset: the forgot-password email, to the link's own address. */
function useSendResetLink(email: string | undefined, onSent: (email: string) => void) {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();
  const send = async () => {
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
  return { send, sending, error };
}

function ErrorLine({ message }: { message?: string }) {
  if (!message) return null;
  return <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{message}</p>;
}

function LinkExpired({ email, onSent }: { email?: string; onSent: (email: string) => void }) {
  const { send, sending, error } = useSendResetLink(email, onSent);
  return (
    <>
      <IconWell icon="/icons/line/clock.svg" />
      <AccessHeading title="This link has expired">
        {email
          ? `Reset links work for 30 minutes. Send a new one to ${email} and use it straight away.`
          : 'Reset links work for 30 minutes. Ask for a new one and use it straight away.'}
      </AccessHeading>
      <TipCard title="Sent more than one?">
        Only the newest link works. Older links stop working as soon as a new one is sent.
      </TipCard>
      <ErrorLine message={error} />
      <div className="flex flex-wrap gap-[12px]">
        {email ? (
          <WebButton onClick={send} isLoading={sending}>Send a new link</WebButton>
        ) : (
          <WebLinkButton href="/forgot-password">Send a new link</WebLinkButton>
        )}
        <WebLinkButton href="/login" variant="ghost">Back to sign in</WebLinkButton>
      </div>
    </>
  );
}

/** An invitation past its 7 days (MG-228): the invitee sends themselves a fresh one. */
function InviteExpired({ token, email, onSent, onRefused }: { token: string; email?: string; onSent: (email: string) => void; onRefused: (s: LinkState) => void }) {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();

  const renew = async () => {
    setSending(true);
    setError(undefined);
    try {
      const res = await renewInviteApi(token);
      onSent(res.data.email);
    } catch (err) {
      if (err instanceof ApiError && err.code === 'LINK_INVALID') {
        onRefused({ kind: 'invalid' });
        return;
      }
      setError(withRequestRef(messageOf(err, 'We couldn’t send a new invite. Please try again.'), err));
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <IconWell icon="/icons/line/clock.svg" />
      <AccessHeading title="Your invitation has expired">
        {email
          ? `Invitations work for 7 days. We can send a new one to ${email} straight away.`
          : 'Invitations work for 7 days. We can send you a new one straight away.'}
      </AccessHeading>
      <TipCard title="Nothing else to do">
        The new email has the same button. Choose your password with it within 7 days and you’re in.
      </TipCard>
      <ErrorLine message={error} />
      <div className="flex flex-wrap gap-[12px]">
        <WebButton onClick={renew} isLoading={sending}>Send me a new invite</WebButton>
        <WebLinkButton href="/login" variant="ghost">Back to sign in</WebLinkButton>
      </div>
    </>
  );
}

function InviteSent({ email }: { email: string }) {
  return (
    <>
      <IconWell icon="/icons/line/sms.svg" />
      <AccessHeading title="New invite sent">
        {`Check ${email} for an email from Masjid Guide. The new link works for 7 days. The old one no longer works.`}
      </AccessHeading>
      <TipCard title="Can’t see it?">Look in your spam or junk folder. It can take a minute or two to arrive.</TipCard>
      <WebLinkButton href="/login" variant="secondary">Back to sign in</WebLinkButton>
    </>
  );
}

function LinkUsed({ purpose, email }: { purpose: Purpose; email?: string }) {
  const invite = purpose === 'invite';
  return (
    <>
      <IconWell icon="/icons/line/tick-circle.svg" />
      <AccessHeading title={invite ? 'You’ve already chosen your password' : 'This link has already been used'}>
        {invite
          ? `This invitation was used to choose a password${email ? ` for ${email}` : ''}. Sign in with it.`
          : 'A password was chosen with this link, and each link works once. Sign in with your new password.'}
      </AccessHeading>
      <TipCard title="Forgotten it already?">Ask for a reset link from the sign-in page. It works for 30 minutes.</TipCard>
      <div className="flex flex-wrap gap-[12px]">
        <WebLinkButton href="/login">Go to sign in</WebLinkButton>
        <WebLinkButton href="/forgot-password" variant="ghost">Forgot password?</WebLinkButton>
      </div>
    </>
  );
}

function LinkReplaced({ purpose, email, onSent }: { purpose: Purpose; email?: string; onSent: (email: string) => void }) {
  const invite = purpose === 'invite';
  const { send, sending, error } = useSendResetLink(email, onSent);
  return (
    <>
      <IconWell icon="/icons/line/sms.svg" />
      <AccessHeading title="A newer link was sent">
        {`Only the newest ${invite ? 'invitation' : 'reset link'} works. Open the latest email from Masjid Guide${email ? ` to ${email}` : ''} and use the button in it.`}
      </AccessHeading>
      <ErrorLine message={error} />
      <div className="flex flex-wrap gap-[12px]">
        {!invite && email && <WebButton onClick={send} isLoading={sending}>Send a new link</WebButton>}
        <WebLinkButton href="/login" variant={invite || !email ? 'primary' : 'ghost'}>Back to sign in</WebLinkButton>
      </div>
    </>
  );
}

function LinkInvalid() {
  return (
    <>
      <IconWell icon="/icons/line/danger.svg" />
      <AccessHeading title="This link isn’t valid">
        It may be missing part of the address, or the invitation was cancelled. Open the link straight from the email, or ask for a new one.
      </AccessHeading>
      <TipCard title="Were you invited?">
        Ask whoever invited you to send the invitation again from My account in MG Dashboard.
      </TipCard>
      <div className="flex flex-wrap gap-[12px]">
        <WebLinkButton href="/forgot-password">Send me a reset link</WebLinkButton>
        <WebLinkButton href="/login" variant="ghost">Back to sign in</WebLinkButton>
      </div>
    </>
  );
}

function PasswordSaved({ invite }: { invite: boolean }) {
  return (
    <>
      <IconWell icon="/icons/line/lock.svg" />
      <AccessHeading title={invite ? 'You’re all set' : 'Password saved'}>
        {invite
          ? 'Your password is saved. Sign in with your email and new password to start managing your masjid.'
          : 'You can sign in with your new password now. Any other devices signed in to this account have been signed out.'}
      </AccessHeading>
      <WebLinkButton href="/login">Go to sign in</WebLinkButton>
    </>
  );
}
