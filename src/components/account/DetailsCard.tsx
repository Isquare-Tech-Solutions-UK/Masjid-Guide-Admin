'use client';

import { useState } from 'react';
import Card from '@/components/ui/Card';
import WebField from '@/components/ui/WebField';
import WebButton from '@/components/ui/WebButton';
import { isUkPhone, PHONE_MESSAGE, phoneInput } from '@/lib/uk-formats';
import PendingEmailBanner from './PendingEmailBanner';
import type { AccountDetails, AccountMe } from '@/types/account';

export type DetailErrors = Partial<Record<keyof AccountDetails, string>>;

interface DetailsCardProps {
  me: AccountMe;
  /** Saves; resolves with field errors when the server refused. */
  onSave: (details: AccountDetails) => Promise<DetailErrors | void>;
  /** A new link for the email change waiting to be confirmed. */
  onResendEmail: () => Promise<void>;
  /** Drops the email change waiting to be confirmed. */
  onCancelEmail: () => Promise<void>;
}

/** Your details (Figma 11.03): name, optional mobile and the email you sign in with. */
export default function DetailsCard({ me, onSave, onResendEmail, onCancelEmail }: DetailsCardProps) {
  const [form, setForm] = useState<AccountDetails>({ fullName: me.fullName, mobile: me.mobile ?? '', email: me.pendingEmail ?? me.email });
  const [errors, setErrors] = useState<DetailErrors>({});
  const [saving, setSaving] = useState(false);

  const set = (key: keyof AccountDetails) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = key === 'mobile' ? phoneInput(e.target.value) : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: DetailErrors = {};
    if (!form.fullName.trim()) next.fullName = 'Enter your name';
    if (!isUkPhone(form.mobile)) next.mobile = PHONE_MESSAGE;
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'Enter a valid email';
    if (Object.keys(next).length) return setErrors(next);
    setSaving(true);
    try {
      setErrors((await onSave({ fullName: form.fullName.trim(), mobile: form.mobile.trim(), email: form.email.trim() })) ?? {});
    } finally {
      setSaving(false);
    }
  };

  const emailHelper = me.pendingEmail
    ? 'Not confirmed yet. Type your current email to cancel the change.'
    : 'You sign in with this. We’ll ask you to confirm a new address.';

  return (
    <Card title="Your details">
      <form onSubmit={submit} noValidate className="flex flex-col gap-[16px]">
        <div className="flex flex-wrap gap-[16px]">
          <WebField className="flex-1 min-w-[220px]" label="Your name" value={form.fullName} onChange={set('fullName')} error={errors.fullName} autoComplete="name" maxLength={100} />
          <WebField
            className="flex-1 min-w-[220px]"
            label="Mobile (optional)"
            value={form.mobile}
            onChange={set('mobile')}
            error={errors.mobile}
            helper="For a text if we can’t reach you by email"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={20}
          />
        </div>
        <WebField label="Email" type="email" value={form.email} onChange={set('email')} error={errors.email} helper={emailHelper} autoComplete="email" />
        {me.pendingEmail && (
          <PendingEmailBanner
            pendingEmail={me.pendingEmail}
            currentEmail={me.email}
            expiresAt={me.pendingEmailExpiresAt}
            onResend={onResendEmail}
            onCancel={onCancelEmail}
          />
        )}
        <div className="flex justify-end">
          <WebButton type="submit" isLoading={saving}>Save details</WebButton>
        </div>
      </form>
    </Card>
  );
}
