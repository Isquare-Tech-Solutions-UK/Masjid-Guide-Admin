'use client';

import { useCallback, useEffect, useState } from 'react';
import WebButton from '@/components/ui/WebButton';
import WebField from '@/components/ui/WebField';
import MaskIcon from '@/components/ui/MaskIcon';
import SecretField from '@/components/bank/SecretField';
import CopyField from '@/components/bank/CopyField';
import OwnerOnlyNote from '@/components/bank/OwnerOnlyNote';
import { getStripeStatus, saveStripeKeys } from '@/lib/api/settings';
import { fieldError, messageOf, withRequestRef } from '@/lib/api/errors';
import { checkKeys, maskedKey, type KeyErrors } from '@/lib/stripe-keys';
import { VIDEOS_URL } from '@/lib/support';
import type { StripeSettingsResponse } from '@/types/settings';
import OnboardingCard from './OnboardingCard';
import StepLoading from './StepLoading';

interface DonationsStepProps {
  onBack: () => void;
  /** Keys saved (or already there): the step is done. */
  onNext: () => Promise<void> | void;
  /** "Do this later": it stays on the Home checklist. */
  onLater: () => Promise<void> | void;
}

/**
 * 13.05 · Step 3: add the masjid's Stripe keys so people can give in the app, or
 * leave it for later. Same key checks as 08.01 / 08.05. Only owners add keys
 * (MG-226); other admins see who can.
 */
export default function DonationsStep({ onBack, onNext, onLater }: DonationsStepProps) {
  const [status, setStatus] = useState<StripeSettingsResponse | null>(null);
  const [loadError, setLoadError] = useState<string>();
  const [publishableKey, setPublishableKey] = useState('');
  const [secretKey, setSecretKey] = useState('');
  const [webhookSecret, setWebhookSecret] = useState('');
  const [errors, setErrors] = useState<KeyErrors>({});
  const [formError, setFormError] = useState<string>();
  const [busy, setBusy] = useState<'save' | 'later' | null>(null);

  const load = useCallback(() => {
    setLoadError(undefined);
    getStripeStatus()
      .then((s) => { setStatus(s); setPublishableKey(s.publishableKey ?? ''); })
      .catch((err: unknown) => setLoadError(withRequestRef(messageOf(err, 'Your donation settings couldn’t be loaded.'), err)));
  }, []);
  useEffect(load, [load]);

  const connected = !!status?.connected;
  const canManage = status?.canManage !== false;
  const unchanged = connected && !secretKey.trim() && !webhookSecret.trim() && publishableKey.trim() === (status?.publishableKey ?? '');

  const save = async () => {
    if (!status) return;
    setFormError(undefined);
    if (!unchanged) {
      const problems = checkKeys({ publishableKey, secretKey, webhookSecret }, connected && status.method !== 'connect');
      setErrors(problems);
      if (Object.values(problems).some(Boolean)) return;
    }
    setBusy('save');
    try {
      if (!unchanged) {
        const next = await saveStripeKeys({ publishableKey: publishableKey.trim(), secretKey: secretKey.trim() || undefined, webhookSecret: webhookSecret.trim() || undefined });
        setStatus(next);
        setSecretKey('');
        setWebhookSecret('');
      }
      await onNext();
    } catch (err) {
      const byField: KeyErrors = { publishableKey: fieldError(err, 'publishableKey'), secretKey: fieldError(err, 'secretKey'), webhookSecret: fieldError(err, 'webhookSecret') };
      if (byField.publishableKey || byField.secretKey || byField.webhookSecret) setErrors(byField);
      else setFormError(withRequestRef(messageOf(err, 'The keys couldn’t be saved. Try again.'), err));
    } finally {
      setBusy(null);
    }
  };

  const next = async () => {
    setBusy('save');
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

  return (
    <OnboardingCard
      eyebrow="Step 3 of 4"
      title="Let people give in the app"
      intro="Add your Stripe keys and donations go straight to your masjid’s bank account. Not ready? Do it later from My Masjid → Donations & bank."
      footerLeft={<WebButton variant="secondary" onClick={onBack} disabled={!!busy}>Back</WebButton>}
      footerRight={
        <>
          {!connected && <WebButton variant={canManage ? 'ghost' : 'primary'} onClick={later} isLoading={busy === 'later'} disabled={!status || !!busy}>Do this later</WebButton>}
          {(canManage || connected) && (
            <WebButton onClick={canManage ? save : next} isLoading={busy === 'save'} disabled={!status || !!busy}>
              {canManage ? 'Save and continue' : 'Continue'}
            </WebButton>
          )}
        </>
      }
    >
      {!status ? (
        <StepLoading error={loadError} onRetry={load} />
      ) : !canManage ? (
        <>
          <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-primary)]">
            {connected ? 'Stripe is already set up, so donations are on.' : 'Donations switch on once the masjid’s Stripe keys are added.'}
          </p>
          <OwnerOnlyNote what={connected ? 'change the Stripe keys' : 'add the Stripe keys'} />
          {formError && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{formError}</p>}
        </>
      ) : (
        <>
          <WebField
            label="Publishable key"
            value={publishableKey}
            placeholder="pk_live_…"
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => { setPublishableKey(e.target.value); setErrors((x) => ({ ...x, publishableKey: undefined })); }}
            helper="Starts with pk_live_"
            error={errors.publishableKey}
          />
          <SecretField
            label="Secret key"
            value={secretKey}
            onChange={(v) => { setSecretKey(v); setErrors((x) => ({ ...x, secretKey: undefined })); }}
            placeholder={connected ? maskedKey(status.keyMode === 'test' ? 'sk_test_' : 'sk_live_', status.secretKeyLast4) : 'sk_live_…'}
            helper={connected ? 'Saved and hidden · paste a new one only to replace it' : 'Starts with sk_live_ · kept private, never shown again'}
            error={errors.secretKey}
          />
          <SecretField
            label="Webhook signing secret"
            value={webhookSecret}
            onChange={(v) => { setWebhookSecret(v); setErrors((x) => ({ ...x, webhookSecret: undefined })); }}
            placeholder={status.webhookConfigured ? maskedKey('whsec_', status.webhookSecretLast4) : 'whsec_…'}
            helper={status.webhookConfigured
              ? 'Saved and hidden · paste a new one only to replace it'
              : 'Add the webhook URL below in Stripe → Developers → Webhooks, then paste its signing secret. Without it, finished donations can’t be confirmed.'}
            error={errors.webhookSecret}
          />
          {status.webhookUrl && <CopyField label="Webhook URL — add this in Stripe" value={status.webhookUrl} />}
          {status.method === 'connect' && (
            <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-warning)]">
              This masjid is connected with Stripe Connect. Saving keys replaces that connection, and donations then use these keys.
            </p>
          )}
          <a
            href={VIDEOS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-[12px] px-[16px] py-[12px] rounded-[12px] bg-[var(--color-bg-info-subtle)] text-[var(--color-text-info)] hover:underline"
          >
            <MaskIcon src="/icons/line/info-circle.svg" size={20} className="shrink-0" />
            <span className="flex-1 min-w-0 font-inter text-[14px] leading-[20px]">Not sure where to find your keys? Watch the 2-minute video ↗</span>
          </a>
          {formError && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{formError}</p>}
        </>
      )}
    </OnboardingCard>
  );
}
