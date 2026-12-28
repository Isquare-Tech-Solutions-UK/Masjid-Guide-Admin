'use client';

import { useState } from 'react';
import MaskIcon from '@/components/ui/MaskIcon';
import { parseServerTime } from '@/lib/masjid-time';

interface PendingEmailBannerProps {
  /** The new email waiting for its link to be opened. */
  pendingEmail: string;
  /** The email they still sign in with. */
  currentEmail: string;
  /** When the link stops working; an older server leaves it out. */
  expiresAt?: string | null;
  onResend: () => Promise<void>;
  onCancel: () => Promise<void>;
}

/** parseServerTime already gives masjid wall-clock time, so no time zone here. */
function until(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
    .format(parseServerTime(iso));
}

/**
 * My account · an email change waiting to be confirmed (MG-233). Figma
 * "Banner" in its info tone, with the two things you can do about it.
 */
export default function PendingEmailBanner({ pendingEmail, currentEmail, expiresAt, onResend, onCancel }: PendingEmailBannerProps) {
  const [busy, setBusy] = useState<'resend' | 'cancel' | null>(null);
  const run = (which: 'resend' | 'cancel', work: () => Promise<void>) => async () => {
    setBusy(which);
    try {
      await work();
    } finally {
      setBusy(null);
    }
  };
  const action = 'font-inter font-medium text-[12px] leading-[16px] underline-offset-2 hover:underline disabled:opacity-50 disabled:no-underline whitespace-nowrap';

  return (
    <div role="status" className="flex items-start gap-[10px] px-[16px] py-[12px] rounded-[12px] bg-[var(--color-bg-info-subtle)] text-[var(--color-text-info)]">
      <MaskIcon src="/icons/line/sms.svg" size={20} className="shrink-0 mt-[1px]" />
      <div className="flex-1 min-w-0 flex flex-col gap-[6px]">
        <p className="font-inter font-medium text-[12px] leading-[16px] break-words">
          Check {pendingEmail} to confirm your new email.
        </p>
        <p className="font-inter text-[12px] leading-[16px] break-words">
          {expiresAt ? `The link works until ${until(expiresAt)}. ` : 'The link works for 24 hours. '}
          Until you confirm, sign in with {currentEmail}.
        </p>
        <div className="flex flex-wrap gap-x-[16px] gap-y-[4px]">
          <button type="button" className={action} disabled={busy !== null} onClick={run('resend', onResend)}>
            {busy === 'resend' ? 'Sending…' : 'Send the link again'}
          </button>
          <button type="button" className={action} disabled={busy !== null} onClick={run('cancel', onCancel)}>
            {busy === 'cancel' ? 'Cancelling…' : 'Cancel change'}
          </button>
        </div>
      </div>
    </div>
  );
}
