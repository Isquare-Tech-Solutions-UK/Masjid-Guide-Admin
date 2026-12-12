'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import AccessLayout, { AccessHeading, IconWell } from '@/components/auth/AccessLayout';
import { WebLinkButton } from '@/components/ui/WebButton';
import { useAuth } from '@/contexts/AuthContext';
import { completeStripeConnect } from '@/lib/api/settings';
import { messageOf, withRequestRef } from '@/lib/api/errors';
import { clearStripeReturn, markJustConnected, stripeReturnPath } from '@/lib/stripe-connect';

/**
 * Where Stripe sends an owner back after Connect with Stripe (MG-223):
 * /stripe/callback?code=...&state=... (or ?error=access_denied). The code and
 * state go to the API, which keeps only the account id, then the owner goes
 * back to where they started.
 */
export default function StripeCallbackPage() {
  return (
    <AccessLayout>
      <Suspense fallback={null}>
        <StripeCallback />
      </Suspense>
    </AccessLayout>
  );
}

type State = { kind: 'checking' } | { kind: 'error'; message: string };

function StripeCallback() {
  const params = useSearchParams();
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const [state, setState] = useState<State>({ kind: 'checking' });
  const [back] = useState(stripeReturnPath);
  const sent = useRef(false);
  const code = params.get('code');
  const stripeState = params.get('state');
  // They left Stripe without connecting (?error=access_denied), or the link is incomplete.
  const cancelled = !!params.get('error') || !code || !stripeState;

  useEffect(() => {
    if (isLoading || sent.current) return;
    if (!isAuthenticated) {
      router.replace('/login?clear');
      return;
    }
    sent.current = true;
    clearStripeReturn();
    if (cancelled || !code || !stripeState) return;
    completeStripeConnect(code, stripeState)
      .then(() => {
        markJustConnected();
        router.replace(back);
      })
      .catch((err: unknown) => setState({
        kind: 'error',
        message: withRequestRef(messageOf(err, 'Stripe couldn’t be connected. Please try again.'), err),
      }));
  }, [isLoading, isAuthenticated, cancelled, code, stripeState, back, router]);

  if (cancelled) {
    return (
      <>
        <IconWell icon="/icons/line/card.svg" />
        <AccessHeading title="Stripe wasn’t connected">
          You left Stripe before connecting. Nothing has changed: try again whenever you’re ready.
        </AccessHeading>
        <WebLinkButton href={back}>Go back</WebLinkButton>
      </>
    );
  }

  switch (state.kind) {
    case 'checking':
      return (
        <>
          <IconWell icon="/icons/line/card.svg" />
          <AccessHeading title="Connecting Stripe…">This takes a moment. Please keep this page open.</AccessHeading>
        </>
      );
    case 'error':
      return (
        <>
          <AccessHeading title="Stripe wasn’t connected">{state.message}</AccessHeading>
          <WebLinkButton href={back} variant="secondary">Go back</WebLinkButton>
        </>
      );
  }
}
