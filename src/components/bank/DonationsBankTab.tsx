'use client';

import { useCallback, useEffect, useState } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import WebButton from '@/components/ui/WebButton';
import Toast from '@/components/ui/Toast';
import MyMasjidTabs, { type MyMasjidTab } from '@/components/my-masjid/MyMasjidTabs';
import { getDonationOptions, getStripeStatus, updateDonationOptions } from '@/lib/api/settings';
import { messageOf, withRequestRef } from '@/lib/api/errors';
import { clearJustConnected, justConnected } from '@/lib/stripe-connect';
import type { DonationOptions, StripeSettingsResponse } from '@/types/settings';
import WarningBanner from './WarningBanner';
import HaveTheseReady from './HaveTheseReady';
import ConnectStripeCard from './ConnectStripeCard';
import StripeStatusCard from './StripeStatusCard';
import DonationOptionsCard from './DonationOptionsCard';
import DisconnectStripeModal from './DisconnectStripeModal';

/**
 * My Masjid → Donations & bank (Figma 08.01–08.06): the masjid's Stripe account,
 * connected with Stripe Connect (MG-223), and the donation options. Owners
 * connect and disconnect; other admins see the status.
 */
export default function DonationsBankTab({ onTab }: { onTab: (tab: MyMasjidTab) => void }) {
  const [status, setStatus] = useState<StripeSettingsResponse | null>(null);
  const [options, setOptions] = useState<DonationOptions | null>(null);
  const [loadError, setLoadError] = useState<string>();
  const [optionsError, setOptionsError] = useState<string>();
  const [removing, setRemoving] = useState(false);
  const [toast, setToast] = useState<string | null>(() => (justConnected() ? 'Stripe connected · Donations are on' : null));

  const load = useCallback(() => {
    Promise.all([getStripeStatus(), getDonationOptions()])
      .then(([s, o]) => { setStatus(s); setOptions(o); })
      .catch((err: unknown) => setLoadError(withRequestRef(messageOf(err, 'Donations & bank couldn’t be loaded.'), err)));
  }, []);

  useEffect(load, [load]);

  // Back from Stripe with the account connected: the toast shows once.
  useEffect(clearJustConnected, []);

  const retry = () => {
    setLoadError(undefined);
    load();
  };

  const clearToast = useCallback(() => setToast(null), []);

  const changeOption = async (key: 'coverFee' | 'anonymous' | 'recentDonors', value: boolean) => {
    if (!options) return;
    const before = options;
    setOptions({ ...options, [key]: value });
    setOptionsError(undefined);
    try {
      setOptions(await updateDonationOptions({ [key]: value }));
    } catch (err) {
      setOptions(before);
      setOptionsError(withRequestRef(messageOf(err, 'That change couldn’t be saved. Try again.'), err));
    }
  };

  const method = status?.method ?? null;

  return (
    <div className="flex flex-col gap-[24px]">
      <PageHeader
        eyebrow="Home  /  My Masjid"
        title="My Masjid"
        subtitle="How donations reach your masjid’s bank. Most masjids set this up once and never change it."
      />
      <MyMasjidTabs active="bank" onChange={onTab} />

      {loadError ? (
        <div className="flex flex-col items-start gap-[12px] p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
          <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">{loadError}</p>
          <WebButton variant="secondary" size="sm" onClick={retry}>Try again</WebButton>
        </div>
      ) : !status || !options ? (
        <div className="flex flex-col gap-[24px]" aria-busy="true" aria-label="Loading">
          {[96, 220].map((h) => (
            <div key={h} className="rounded-[20px] bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] animate-pulse" style={{ height: h }} />
          ))}
        </div>
      ) : method === null ? (
        <>
          <WarningBanner message="Donations are switched off until an owner connects the masjid’s Stripe account." />
          <div className="flex flex-wrap items-start gap-[24px]">
            <div className="flex-[2_1_560px] min-w-0">
              <ConnectStripeCard canManage={status.canManage} connectAvailable={status.connectAvailable} from="bank" />
            </div>
            <div className="flex-[1_1_280px] max-w-[420px] min-w-0">
              <HaveTheseReady />
            </div>
          </div>
          <DonationOptionsCard options={options} onChange={changeOption} />
        </>
      ) : method === 'keys' ? (
        <>
          <WarningBanner message="Donations still use the Stripe keys pasted here before. Connect with Stripe instead: it’s safer, and the saved keys are deleted as soon as you do." />
          <ConnectStripeCard
            canManage={status.canManage}
            connectAvailable={status.connectAvailable}
            from="bank"
            title="Switch to Connect with Stripe"
            intro="Sign in to the same Stripe account and donations carry on as before. Masjid Guide stops keeping any of your keys."
          />
          {status.canManage && (
            <div>
              <WebButton variant="ghost" size="sm" onClick={() => setRemoving(true)}>Remove saved keys</WebButton>
            </div>
          )}
          {optionsError && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{optionsError}</p>}
          <DonationOptionsCard options={options} onChange={changeOption} />
        </>
      ) : (
        <>
          <StripeStatusCard status={status} onDisconnect={() => setRemoving(true)} />
          {optionsError && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{optionsError}</p>}
          <DonationOptionsCard options={options} onChange={changeOption} />
        </>
      )}

      {removing && status && (
        <DisconnectStripeModal
          status={status}
          onClose={() => setRemoving(false)}
          onDisconnected={(next) => {
            setRemoving(false);
            setToast(status.method === 'keys' ? 'Stripe keys removed · Donations are off' : 'Stripe disconnected · Donations are off');
            setStatus(next);
          }}
        />
      )}

      <Toast message={toast} onDone={clearToast} />
    </div>
  );
}
