'use client';

import { useState } from 'react';
import MaskIcon from '@/components/ui/MaskIcon';
import WebButton from '@/components/ui/WebButton';
import { messageOf, withRequestRef } from '@/lib/api/errors';
import { PAYMENT_METHODS, goToStripe, type StripeReturn } from '@/lib/stripe-connect';
import OwnerOnlyNote from './OwnerOnlyNote';

interface ConnectStripeCardProps {
  canManage: boolean;
  connectAvailable: boolean;
  /** Where Stripe sends the owner back to. */
  from: StripeReturn;
  title?: string;
  intro?: string;
  buttonLabel?: string;
}

/**
 * Stripe Connect (MG-223): the owner signs in to the masjid's Stripe account,
 * or creates one, and comes back connected. Masjid Guide never sees or keeps
 * the account's keys.
 */
export default function ConnectStripeCard({
  canManage,
  connectAvailable,
  from,
  title = 'Connect your Stripe account',
  intro = 'Donations go straight to the masjid’s own Stripe account and on to its bank. You sign in to Stripe (or create an account) and come back here. We never see or keep your Stripe keys.',
  buttonLabel = 'Connect with Stripe',
}: ConnectStripeCardProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const connect = async () => {
    setBusy(true);
    setError(undefined);
    try {
      await goToStripe(from);
    } catch (err) {
      setError(withRequestRef(messageOf(err, 'Stripe couldn’t be opened. Try again.'), err));
      setBusy(false);
    }
  };

  return (
    <section className="flex flex-col gap-[16px] p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
      <div className="flex items-start gap-[16px]">
        <span className="shrink-0 p-[12px] rounded-[12px] bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)]">
          <MaskIcon src="/icons/line/card.svg" size={24} />
        </span>
        <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
          <h2 className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">{title}</h2>
          <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">{intro}</p>
          <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{PAYMENT_METHODS}</p>
        </div>
      </div>
      {canManage ? (
        <div className="flex flex-wrap items-center gap-[12px]">
          <WebButton onClick={connect} isLoading={busy} disabled={!connectAvailable}>{buttonLabel}</WebButton>
          {!connectAvailable && (
            <span className="font-inter text-[13px] leading-[18px] text-[var(--color-text-tertiary)]">
              Connecting Stripe isn’t switched on yet. Contact support and we’ll set it up with you.
            </span>
          )}
        </div>
      ) : (
        <OwnerOnlyNote />
      )}
      {error && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{error}</p>}
    </section>
  );
}
