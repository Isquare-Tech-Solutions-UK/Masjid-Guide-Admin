'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import AccessLayout, { AccessHeading, IconWell, TipCard } from '@/components/auth/AccessLayout';
import { WebLinkButton } from '@/components/ui/WebButton';
import { confirmEmail } from '@/lib/api/account';
import { ApiError } from '@/lib/api/client';
import { messageOf, withRequestRef } from '@/lib/api/errors';

/**
 * Where the "confirm your new email" link lands (MG-233):
 * https://admin.masjidguide.com/confirm-email?token=...
 * Confirmed, expired, already confirmed and invalid each get their own screen.
 */
export default function ConfirmEmailPage() {
  return (
    <AccessLayout>
      <Suspense fallback={null}>
        <ConfirmEmail />
      </Suspense>
    </AccessLayout>
  );
}

type State =
  | { kind: 'checking' }
  | { kind: 'done' }
  | { kind: 'expired' }
  | { kind: 'used' }
  | { kind: 'invalid'; message?: string }
  | { kind: 'error'; message: string };

const INVALID_DEFAULT = 'This link isn’t valid';

function ConfirmEmail() {
  const token = useSearchParams().get('token') ?? '';
  const [state, setState] = useState<State>(token ? { kind: 'checking' } : { kind: 'invalid' });
  const sent = useRef(false);

  useEffect(() => {
    if (!token || sent.current) return;
    sent.current = true;
    confirmEmail(token)
      .then(() => setState({ kind: 'done' }))
      .catch((err: unknown) => {
        if (err instanceof ApiError && err.code === 'TOKEN_EXPIRED') setState({ kind: 'expired' });
        else if (err instanceof ApiError && err.code === 'LINK_USED') setState({ kind: 'used' });
        else if (err instanceof ApiError && err.code === 'LINK_INVALID') setState({ kind: 'invalid', message: err.message });
        else setState({ kind: 'error', message: withRequestRef(messageOf(err, 'We couldn’t confirm your email. Please try again.'), err) });
      });
  }, [token]);

  switch (state.kind) {
    case 'checking':
      return (
        <div className="flex flex-col gap-[8px] w-full" aria-busy="true">
          <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">Confirming your new email…</p>
        </div>
      );
    case 'done':
      return (
        <>
          <IconWell icon="/icons/line/tick-circle.svg" />
          <AccessHeading title="Email confirmed">
            Sign in with your new email from now on. Your password hasn’t changed. We’ve let your old address know.
          </AccessHeading>
          <WebLinkButton href="/login">Go to sign in</WebLinkButton>
        </>
      );
    case 'expired':
      return (
        <>
          <IconWell icon="/icons/line/clock.svg" />
          <AccessHeading title="This link has expired">
            Confirmation links work for 24 hours, and your email hasn’t changed. Sign in with your current email and send a new link from My account.
          </AccessHeading>
          <TipCard title="Where to find it">In MG Dashboard, open the menu with your name, choose My account, then Send the link again.</TipCard>
          <WebLinkButton href="/login">Go to sign in</WebLinkButton>
        </>
      );
    case 'used':
      return (
        <>
          <IconWell icon="/icons/line/tick-circle.svg" />
          <AccessHeading title="Already confirmed">
            You’ve already confirmed this email, so there’s nothing more to do. Sign in with your new email.
          </AccessHeading>
          <WebLinkButton href="/login">Go to sign in</WebLinkButton>
        </>
      );
    case 'invalid':
      return (
        <>
          <IconWell icon="/icons/line/danger.svg" />
          <AccessHeading title="This link isn’t valid">
            {state.message && state.message !== INVALID_DEFAULT
              ? `${state.message}. Your email hasn’t changed.`
              : 'It may be missing part of the address, or a newer link was sent, or the change was cancelled. Your email hasn’t changed.'}
          </AccessHeading>
          <TipCard title="Still want to change it?">Sign in and change your email again in My account. Use the newest link we send.</TipCard>
          <WebLinkButton href="/login">Go to sign in</WebLinkButton>
        </>
      );
    case 'error':
      return (
        <>
          <AccessHeading title="Something went wrong">{state.message}</AccessHeading>
          <WebLinkButton href="/login" variant="secondary">Go to sign in</WebLinkButton>
        </>
      );
  }
}
