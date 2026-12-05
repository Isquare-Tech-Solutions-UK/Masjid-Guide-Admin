'use client';

import { useState } from 'react';
import { IconWell, AccessHeading, TipCard } from './AccessLayout';
import WebButton, { WebLinkButton } from '@/components/ui/WebButton';
import { forgotPasswordApi } from '@/lib/api/auth';

/** Figma 01.05 · Reset email sent. */
export default function ResetEmailSent({ email }: { email: string }) {
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);

  const resend = async () => {
    setResending(true);
    try {
      await forgotPasswordApi(email);
      setResent(true);
    } catch {
      // The first email may still arrive; the button stays for another try.
    } finally {
      setResending(false);
    }
  };

  return (
    <>
      <IconWell icon="/icons/access/sms.svg" />
      <AccessHeading title="Check your inbox">
        If {email} belongs to an admin account, we’ve sent a link to reset your password. It expires in 30 minutes.
      </AccessHeading>
      <TipCard title="Didn’t get it?">
        Check your spam folder, or ask another admin to re-send your invite from My account → Admin logins.
      </TipCard>
      <div className="flex flex-wrap items-center gap-[12px]">
        <WebLinkButton href="/login">Back to sign in</WebLinkButton>
        <WebButton variant="ghost" onClick={resend} isLoading={resending} disabled={resent}>
          {resent ? 'Sent again' : 'Resend email'}
        </WebButton>
      </div>
    </>
  );
}
