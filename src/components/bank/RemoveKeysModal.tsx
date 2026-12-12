'use client';

import { useState } from 'react';
import WebModal from '@/components/ui/WebModal';
import WebButton from '@/components/ui/WebButton';
import { clearStripeKeys } from '@/lib/api/settings';
import { messageOf, withRequestRef } from '@/lib/api/errors';
import { PAYMENT_METHODS, keysSummary } from '@/lib/stripe-keys';
import type { StripeSettingsResponse } from '@/types/settings';

/** Figma 08.04: removing the keys switches donations off everywhere at once (owners only). */
export default function RemoveKeysModal({ status, onClose, onRemoved }: { status: StripeSettingsResponse; onClose: () => void; onRemoved: (next: StripeSettingsResponse) => void }) {
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState<string>();
  const remove = async () => {
    setRemoving(true);
    setError(undefined);
    try {
      onRemoved(await clearStripeKeys());
    } catch (err) {
      setError(withRequestRef(messageOf(err, 'The keys couldn’t be removed. Try again.'), err));
      setRemoving(false);
    }
  };
  const [mode, ...rest] = keysSummary(status.keyMode, status.keysUpdatedAt, status.keysUpdatedBy).split(' · ');
  return (
    <WebModal
      isOpen
      onClose={onClose}
      size="sm"
      title="Remove your Stripe keys?"
      subtitle="Donations switch off in the app and on the website straight away."
      actions={
        <>
          <WebButton variant="ghost" onClick={onClose} disabled={removing}>Keep keys</WebButton>
          <WebButton variant="danger" isLoading={removing} onClick={remove}>Remove keys</WebButton>
        </>
      }
    >
      <div className="flex flex-col gap-[4px] p-[16px] rounded-[12px] bg-[var(--color-bg-surface-subtle)] border border-[var(--color-border-default)]">
        <p className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">Stripe · {mode.toLowerCase()}</p>
        <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">
          {[...rest.map((r) => r.charAt(0).toUpperCase() + r.slice(1)), PAYMENT_METHODS].join(' · ')}
        </p>
      </div>
      <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">Money already paid out isn’t affected. You can add keys again at any time.</p>
      {error && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{error}</p>}
    </WebModal>
  );
}
