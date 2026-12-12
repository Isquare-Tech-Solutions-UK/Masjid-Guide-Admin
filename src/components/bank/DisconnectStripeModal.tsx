'use client';

import { useState } from 'react';
import WebModal from '@/components/ui/WebModal';
import WebButton from '@/components/ui/WebButton';
import { disconnectStripe } from '@/lib/api/settings';
import { messageOf, withRequestRef } from '@/lib/api/errors';
import { PAYMENT_METHODS, connectionSummary } from '@/lib/stripe-connect';
import type { StripeSettingsResponse } from '@/types/settings';

/** Figma 08.04, Stripe Connect: disconnecting switches donations off everywhere at once. */
export default function DisconnectStripeModal({ status, onClose, onDisconnected }: {
  status: StripeSettingsResponse;
  onClose: () => void;
  onDisconnected: (next: StripeSettingsResponse) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const legacy = status.method === 'keys';
  const disconnect = async () => {
    setBusy(true);
    setError(undefined);
    try {
      onDisconnected(await disconnectStripe());
    } catch (err) {
      setError(withRequestRef(messageOf(err, 'Stripe couldn’t be disconnected. Try again.'), err));
      setBusy(false);
    }
  };
  return (
    <WebModal
      isOpen
      onClose={onClose}
      size="sm"
      title={legacy ? 'Remove your saved Stripe keys?' : 'Disconnect Stripe?'}
      subtitle="Donations switch off in the app and on the website straight away."
      actions={
        <>
          <WebButton variant="ghost" onClick={onClose} disabled={busy}>{legacy ? 'Keep keys' : 'Stay connected'}</WebButton>
          <WebButton variant="danger" isLoading={busy} onClick={disconnect}>{legacy ? 'Remove keys' : 'Disconnect'}</WebButton>
        </>
      }
    >
      <div className="flex flex-col gap-[4px] p-[16px] rounded-[12px] bg-[var(--color-bg-surface-subtle)] border border-[var(--color-border-default)]">
        <p className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">
          Stripe{status.accountName ? ` · ${status.accountName}` : ''}
        </p>
        <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">
          {connectionSummary(status.keyMode, status.keysUpdatedAt, status.keysUpdatedBy)} · {PAYMENT_METHODS}
        </p>
      </div>
      <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">
        Your Stripe account and the money in it aren’t affected. You can connect again at any time.
      </p>
      {error && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{error}</p>}
    </WebModal>
  );
}
