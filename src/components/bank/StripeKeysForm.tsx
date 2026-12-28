'use client';

import { useState } from 'react';
import WebField from '@/components/ui/WebField';
import WebButton from '@/components/ui/WebButton';
import MaskIcon from '@/components/ui/MaskIcon';
import StatusTag from '@/components/ui/StatusTag';
import { fieldError, messageOf, withRequestRef } from '@/lib/api/errors';
import { saveStripeKeys } from '@/lib/api/settings';
import type { StripeSettingsResponse } from '@/types/settings';
import SecretField from './SecretField';
import CopyField from './CopyField';
import { checkKeys, maskedKey, type KeyErrors } from '@/lib/stripe-keys';

interface StripeKeysFormProps {
  /** The saved status; with keys saved, the form updates them instead of adding them. */
  status: StripeSettingsResponse;
  onSaved: (status: StripeSettingsResponse) => void;
  onCancel?: () => void;
}

/** Figma 08.01 / 08.03: paste the masjid's own Stripe keys. Saved secrets are never shown again. */
export default function StripeKeysForm({ status, onSaved, onCancel }: StripeKeysFormProps) {
  // Saved keys to keep when a field is left empty (a Stripe Connect account has none).
  const updating = status.connected && status.method !== 'connect';
  const [publishableKey, setPublishableKey] = useState(status.publishableKey ?? '');
  const [secretKey, setSecretKey] = useState('');
  const [webhookSecret, setWebhookSecret] = useState('');
  const [errors, setErrors] = useState<KeyErrors>({});
  const [formError, setFormError] = useState<string>();
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const problems = checkKeys({ publishableKey, secretKey, webhookSecret }, updating);
    setErrors(problems);
    setFormError(undefined);
    if (Object.keys(problems).length > 0) return;
    setSaving(true);
    try {
      const next = await saveStripeKeys({
        publishableKey: publishableKey.trim(),
        secretKey: secretKey.trim() || undefined,
        webhookSecret: webhookSecret.trim() || undefined,
      });
      setSecretKey('');
      setWebhookSecret('');
      onSaved(next);
    } catch (err) {
      const byField: KeyErrors = {
        publishableKey: fieldError(err, 'publishableKey'),
        secretKey: fieldError(err, 'secretKey'),
        webhookSecret: fieldError(err, 'webhookSecret'),
      };
      if (byField.publishableKey || byField.secretKey || byField.webhookSecret) setErrors(byField);
      else setFormError(withRequestRef(messageOf(err, 'The keys couldn’t be saved. Try again.'), err));
    } finally {
      setSaving(false);
    }
  };

  const tag = updating
    ? <StatusTag tone="live" label={status.keyMode === 'test' ? 'Test keys' : 'Live keys'} />
    : <StatusTag tone="draft" label="Not configured" />;

  return (
    <section className="flex flex-col gap-[20px] p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] min-w-0">
      <div className="flex items-start gap-[16px]">
        <span className="shrink-0 p-[12px] rounded-[12px] bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)]">
          <MaskIcon src="/icons/line/card.svg" size={24} />
        </span>
        <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
          <div className="flex flex-wrap items-center gap-[8px]">
            <h2 className="font-urbanist font-semibold text-[20px] leading-[28px] text-[var(--color-text-primary)]">{updating ? 'Update Stripe keys' : 'Stripe keys'}</h2>
            {tag}
          </div>
          <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">
            {updating
              ? 'Paste the new keys from Stripe. Leave a field as it is to keep the current key.'
              : 'Paste the keys from the masjid’s Stripe account. Donations switch on as soon as they’re saved.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-[16px] gap-y-[16px] items-start">
        <WebField
          label="Publishable key"
          value={publishableKey}
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => { setPublishableKey(e.target.value); setErrors((x) => ({ ...x, publishableKey: undefined })); }}
          error={errors.publishableKey}
          helper="Starts with pk_live_ (pk_test_ while testing)."
        />
        <SecretField
          label="Secret key"
          value={secretKey}
          onChange={(v) => { setSecretKey(v); setErrors((x) => ({ ...x, secretKey: undefined })); }}
          placeholder={updating ? maskedKey(status.keyMode === 'test' ? 'sk_test_' : 'sk_live_', status.secretKeyLast4) : undefined}
          error={errors.secretKey}
          helper={updating ? 'Current key hidden. Paste a new one to replace it.' : 'Starts with sk_live_. Hidden once saved.'}
        />
        <SecretField
          label="Webhook signing secret"
          value={webhookSecret}
          onChange={(v) => { setWebhookSecret(v); setErrors((x) => ({ ...x, webhookSecret: undefined })); }}
          placeholder={updating && status.webhookConfigured ? maskedKey('whsec_', status.webhookSecretLast4) : undefined}
          error={errors.webhookSecret}
          helper={updating && status.webhookConfigured ? 'Current secret hidden. Paste a new one to replace it.' : 'From Stripe → Developers → Webhooks → your endpoint.'}
        />
        {status.webhookUrl && <CopyField label="Webhook URL — add this in Stripe" value={status.webhookUrl} />}
      </div>

      {status.method === 'connect' && (
        <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-warning)]">
          This masjid is connected with Stripe Connect{status.accountName ? ` (${status.accountName})` : ''}. Saving keys replaces that connection, and donations then use these keys.
        </p>
      )}

      {formError && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{formError}</p>}

      <div className="flex items-center gap-[8px]">
        <WebButton isLoading={saving} onClick={save}>{updating ? 'Save new keys' : 'Save keys'}</WebButton>
        {onCancel && <WebButton variant="ghost" onClick={onCancel} disabled={saving}>Cancel</WebButton>}
      </div>

      <p className="flex items-center gap-[8px] font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">
        <MaskIcon src="/icons/line/lock.svg" size={16} className="shrink-0" />
        Keys are stored encrypted. Masjid Guide never sees or holds your money.
      </p>
    </section>
  );
}
