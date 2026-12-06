'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import AccessLayout, { AccessHeading, IconWell } from '@/components/auth/AccessLayout';
import { WebLinkButton } from '@/components/ui/WebButton';
import { confirmEmail } from '@/lib/api/account';
import { ApiError } from '@/lib/api/client';
import { messageOf, withRequestRef } from '@/lib/api/errors';

/** Where the "confirm your new email" link lands: https://admin.masjidguide.com/confirm-email?token=... */
export default function ConfirmEmailPage() {
  return (
    <AccessLayout>
      <Suspense fallback={null}>
        <ConfirmEmail />
      </Suspense>
    </AccessLayout>
  );
}

type State = { kind: 'checking' } | { kind: 'done' } | { kind: 'expired'; message?: string } | { kind: 'error'; message: string };

function ConfirmEmail() {
  const token = useSearchParams().get('token') ?? '';
  const [state, setState] = useState<State>(token ? { kind: 'checking' } : { kind: 'expired' });
  const sent = useRef(false);

  useEffect(() => {
    if (!token || sent.current) return;
    sent.current = true;
    confirmEmail(token)
      .then(() => setState({ kind: 'done' }))
      .catch((err: unknown) => {
        if (err instanceof ApiError && err.code === 'TOKEN_EXPIRED') setState({ kind: 'expired', message: err.message });
        else setState({ kind: 'error', message: withRequestRef(messageOf(err, 'We couldn’t confirm your email. Please try again.'), err) });
      });
  }, [token]);

  switch (state.kind) {
    case 'checking':
      return <div className="h-[200px] w-full" aria-busy="true" />;
    case 'done':
      return (
        <>
          <IconWell icon="/icons/access/sms.svg" />
          <AccessHeading title="Email confirmed">Sign in with your new email from now on. Your password hasn’t changed.</AccessHeading>
          <WebLinkButton href="/login">Go to sign in</WebLinkButton>
        </>
      );
    case 'expired':
      return (
        <>
          <IconWell icon="/icons/access/clock.svg" />
          <AccessHeading title="This link has expired">
            {state.message && state.message !== 'This link is invalid or has expired'
              ? state.message
              : 'Confirmation links work for 24 hours. Sign in with your current email and change it again in My account.'}
          </AccessHeading>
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
