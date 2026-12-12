'use client';

import { useCallback, useEffect, useState } from 'react';
import WebButton from '@/components/ui/WebButton';
import MaskIcon from '@/components/ui/MaskIcon';
import StatusTag from '@/components/ui/StatusTag';
import OwnerOnlyNote from '@/components/bank/OwnerOnlyNote';
import { getStripeStatus } from '@/lib/api/settings';
import { messageOf, withRequestRef } from '@/lib/api/errors';
import { PAYMENT_METHODS, clearJustConnected, goToStripe, justConnected } from '@/lib/stripe-connect';
import { VIDEOS_URL } from '@/lib/support';
import type { StripeSettingsResponse } from '@/types/settings';
import OnboardingCard from './OnboardingCard';
import StepLoading from './StepLoading';

interface DonationsStepProps {
  onBack: () => void;
  /** Stripe connected (or already there): the step is done. */
  onNext: () => Promise<void> | void;
  /** "Do this later": it stays on the Home checklist. */
  onLater: () => Promise<void> | void;
}

/**
 * 13.05 · Step 3: connect the masjid's Stripe account (Stripe Connect, MG-223)
 * so people can give in the app, or leave it for later. The owner signs in to
 * Stripe and comes back here; no keys are typed in.
 */
export default function DonationsStep({ onBack, onNext, onLater }: DonationsStepProps) {
  const [status, setStatus] = useState<StripeSettingsResponse | null>(null);
  const [loadError, setLoadError] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const [busy, setBusy] = useState<'connect' | 'next' | 'later' | null>(null);
  const [cameBack] = useState(justConnected);
  useEffect(clearJustConnected, []);

  const load = useCallback(() => {
    setLoadError(undefined);
    getStripeStatus()
      .then(setStatus)
      .catch((err: unknown) => setLoadError(withRequestRef(messageOf(err, 'Your donation settings couldn’t be loaded.'), err)));
  }, []);
  useEffect(load, [load]);

  const connected = status?.method === 'connect';

  const connect = async () => {
    setBusy('connect');
    setFormError(undefined);
    try {
      await goToStripe('onboarding');
    } catch (err) {
      setFormError(withRequestRef(messageOf(err, 'Stripe couldn’t be opened. Try again.'), err));
      setBusy(null);
    }
  };

  const next = async () => {
    setBusy('next');
    setFormError(undefined);
    try { await onNext(); } catch (err) {
      setFormError(withRequestRef(messageOf(err, 'That didn’t work. Try again.'), err));
    } finally { setBusy(null); }
  };

  const later = async () => {
    setBusy('later');
    setFormError(undefined);
    try { await onLater(); } catch (err) {
      setFormError(withRequestRef(messageOf(err, 'That didn’t work. Try again.'), err));
    } finally { setBusy(null); }
  };

  const canConnect = !!status?.canManage && !!status?.connectAvailable;

  return (
    <OnboardingCard
      eyebrow="Step 3 of 4"
      title="Let people give in the app"
      intro="Connect the masjid’s Stripe account and donations go straight to your masjid’s bank account. Not ready? Do it later from My Masjid → Donations & bank."
      footerLeft={<WebButton variant="secondary" onClick={onBack} disabled={!!busy}>Back</WebButton>}
      footerRight={
        connected ? (
          <WebButton onClick={next} isLoading={busy === 'next'} disabled={!!busy}>Continue</WebButton>
        ) : (
          <>
            <WebButton variant="ghost" onClick={later} isLoading={busy === 'later'} disabled={!status || !!busy}>Do this later</WebButton>
            {canConnect && (
              <WebButton onClick={connect} isLoading={busy === 'connect'} disabled={!!busy}>
                {status?.method === 'keys' ? 'Switch to Connect with Stripe' : 'Connect with Stripe'}
              </WebButton>
            )}
          </>
        )
      }
    >
      {!status ? (
        <StepLoading error={loadError} onRetry={load} />
      ) : connected ? (
        <div className="flex flex-col gap-[8px] p-[16px] rounded-[12px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface-subtle)]">
          <div className="flex flex-wrap items-center gap-[8px]">
            <p className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">
              {cameBack ? 'Stripe is connected' : 'Stripe is already connected'}{status.accountName ? ` · ${status.accountName}` : ''}
            </p>
            <StatusTag tone={status.chargesEnabled ? 'live' : 'draft'} label={status.chargesEnabled ? 'Active' : 'Needs details'} />
          </div>
          <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">
            {status.chargesEnabled
              ? PAYMENT_METHODS
              : 'Stripe needs a few more details before it can take donations. Finish them in your Stripe dashboard.'}
          </p>
        </div>
      ) : (
        <>
          <ul className="flex flex-col gap-[10px]">
            {[
              'Sign in to the masjid’s Stripe account, or create one in a few minutes',
              'Stripe may ask for the charity number and bank details',
              'We never see or keep your Stripe keys',
            ].map((item) => (
              <li key={item} className="flex items-start gap-[10px]">
                <span className="shrink-0 mt-[1px] size-[20px] rounded-full bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)] flex items-center justify-center">
                  <MaskIcon src="/icons/ui/check.svg" size={12} />
                </span>
                <span className="font-inter text-[14px] leading-[20px] text-[var(--color-text-primary)]">{item}</span>
              </li>
            ))}
          </ul>
          {status.method === 'keys' && (
            <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">
              Donations already use Stripe keys pasted earlier. Switch to Connect with Stripe and the saved keys are deleted.
            </p>
          )}
          {!status.canManage && <OwnerOnlyNote />}
          {status.canManage && !status.connectAvailable && (
            <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-tertiary)]">
              Connecting Stripe isn’t switched on yet. Choose Do this later, and contact support so we can set it up with you.
            </p>
          )}
          <a
            href={VIDEOS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-[12px] px-[16px] py-[12px] rounded-[12px] bg-[var(--color-bg-info-subtle)] text-[var(--color-text-info)] hover:underline"
          >
            <MaskIcon src="/icons/line/info-circle.svg" size={20} className="shrink-0" />
            <span className="flex-1 min-w-0 font-inter text-[14px] leading-[20px]">Not sure how Stripe works? Watch the 2-minute video ↗</span>
          </a>
        </>
      )}
      {formError && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{formError}</p>}
    </OnboardingCard>
  );
}
