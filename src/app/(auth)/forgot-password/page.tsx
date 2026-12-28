'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import AccessLayout, { AccessHeading } from '@/components/auth/AccessLayout';
import ResetEmailSent from '@/components/auth/ResetEmailSent';
import WebField from '@/components/ui/WebField';
import WebButton, { WebLinkButton } from '@/components/ui/WebButton';
import { forgotPasswordApi } from '@/lib/api/auth';
import { fieldError, messageOf, withRequestRef } from '@/lib/api/errors';
import MaskIcon from '@/components/ui/MaskIcon';

/** Figma 01.04 · Forgot password, then 01.05 · Reset email sent. */
export default function ForgotPasswordPage() {
  return (
    <AccessLayout>
      <Suspense fallback={null}>
        <ForgotPassword />
      </Suspense>
    </AccessLayout>
  );
}

function ForgotPassword() {
  const [email, setEmail] = useState(useSearchParams().get('email') ?? '');
  const [error, setError] = useState<string>();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setError('Type the email address you sign in with');
      return;
    }
    setIsLoading(true);
    setError(undefined);
    try {
      await forgotPasswordApi(value);
      setSentTo(value);
    } catch (err) {
      setError(fieldError(err, 'email') ?? withRequestRef(messageOf(err, 'We couldn’t send the email. Please try again.'), err));
    } finally {
      setIsLoading(false);
    }
  };

  if (sentTo) return <ResetEmailSent email={sentTo} />;

  return (
    <>
      <WebLinkButton href="/login" variant="ghost" size="sm" className="-ml-[12px]">
        ← Back to sign in
      </WebLinkButton>
      <AccessHeading title="Forgot your password?">
        Type the email you use to sign in. We’ll send you a link to choose a new password.
      </AccessHeading>
      <form onSubmit={submit} noValidate className="flex flex-col gap-[16px] w-full">
        <WebField
          label="Email"
          type="email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setError(undefined); }}
          helper="The email address for this masjid’s admin account"
          error={error}
          autoComplete="email"
          autoFocus
        />
        <WebButton type="submit" fullWidth isLoading={isLoading}>Send reset link</WebButton>
      </form>
      <div className="w-full flex items-center gap-[12px] p-[16px] rounded-[16px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
        <MaskIcon src="/icons/line/user.svg" size={20} className="text-[var(--color-icon-secondary)] shrink-0" />
        <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">
          Not sure which email? Call Masjid Guide support and we’ll help you get back in.
        </p>
      </div>
    </>
  );
}
