'use client';

import { useCallback, useEffect, useState } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import WebButton from '@/components/ui/WebButton';
import MaskIcon from '@/components/ui/MaskIcon';
import StatusTag from '@/components/ui/StatusTag';
import Toast from '@/components/ui/Toast';
import MyMasjidTabs, { type MyMasjidTab } from '@/components/my-masjid/MyMasjidTabs';
import { getDonationOptions, getStripeStatus, updateDonationOptions } from '@/lib/api/settings';
import { messageOf, withRequestRef } from '@/lib/api/errors';
import type { DonationOptions, StripeSettingsResponse } from '@/types/settings';
import WarningBanner from './WarningBanner';
import HaveTheseReady from './HaveTheseReady';
import StripeKeysForm from './StripeKeysForm';
import StripeStatusCard from './StripeStatusCard';
import DonationOptionsCard from './DonationOptionsCard';
import RemoveKeysModal from './RemoveKeysModal';
import OwnerOnlyNote from './OwnerOnlyNote';

/**
 * My Masjid → Donations & bank (Figma 08.01–08.06, MG-226): the masjid's own
 * Stripe keys and the donation options. Owners add, update and remove the keys;
 * other admins see the status.
 */
export default function DonationsBankTab({ onTab }: { onTab: (tab: MyMasjidTab) => void }) {
  const [status, setStatus] = useState<StripeSettingsResponse | null>(null);
  const [options, setOptions] = useState<DonationOptions | null>(null);
  const [loadError, setLoadError] = useState<string>();
  const [optionsError, setOptionsError] = useState<string>();
  const [editing, setEditing] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const load = useCallback(() => {
    Promise.all([getStripeStatus(), getDonationOptions()])
      .then(([s, o]) => { setStatus(s); setOptions(o); })
      .catch((err: unknown) => setLoadError(withRequestRef(messageOf(err, 'Donations & bank couldn’t be loaded.'), err)));
  }, []);

  useEffect(load, [load]);

  const retry = () => {
    setLoadError(undefined);
    load();
  };

  const clearToast = useCallback(() => setToast(null), []);

  const changeOption = async (key: keyof DonationOptions, value: boolean) => {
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

  const connected = !!status?.connected;
  const canManage = status?.canManage !== false;
  const showForm = !!status && (!connected || editing);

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
      ) : showForm ? (
        <>
          <WarningBanner
            message={connected
              ? `You’re changing ${status.keyMode === 'test' ? 'test' : 'live'} keys. Donations keep using the current keys until the new ones are saved.`
              : canManage
                ? 'Donations are switched off until you connect the masjid’s bank account.'
                : 'Donations are switched off until an owner adds the masjid’s Stripe keys.'}
          />
          <div className="flex flex-wrap items-start gap-[24px]">
            <div className="flex-[2_1_560px] min-w-0">
              {canManage ? (
                <StripeKeysForm
                  status={status}
                  onCancel={connected ? () => setEditing(false) : undefined}
                  onSaved={(next) => {
                    setToast(connected ? 'Stripe keys updated · Donations are on again' : 'Stripe keys saved · Donations are on');
                    setStatus(next);
                    setEditing(false);
                  }}
                />
              ) : (
                <NotSetUpCard />
              )}
            </div>
            <div className="flex-[1_1_280px] max-w-[420px] min-w-0">
              <HaveTheseReady />
            </div>
          </div>
        </>
      ) : (
        <>
          <StripeStatusCard status={status} onUpdate={() => setEditing(true)} onRemove={() => setRemoving(true)} />
          {optionsError && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{optionsError}</p>}
          <DonationOptionsCard options={options} onChange={changeOption} />
        </>
      )}

      {removing && status && (
        <RemoveKeysModal
          status={status}
          onClose={() => setRemoving(false)}
          onRemoved={(next) => {
            setRemoving(false);
            setStatus(next);
            setToast('Stripe keys removed · Donations are off');
          }}
        />
      )}

      <Toast message={toast} onDone={clearToast} />
    </div>
  );
}

/** For admins who aren't owners while no keys are saved: what's missing and who can add it. */
function NotSetUpCard() {
  return (
    <section className="flex flex-col gap-[16px] p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] min-w-0">
      <div className="flex items-start gap-[16px]">
        <span className="shrink-0 p-[12px] rounded-[12px] bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)]">
          <MaskIcon src="/icons/line/card.svg" size={24} />
        </span>
        <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
          <div className="flex flex-wrap items-center gap-[8px]">
            <h2 className="font-urbanist font-semibold text-[20px] leading-[28px] text-[var(--color-text-primary)]">Stripe keys</h2>
            <StatusTag tone="draft" label="Not configured" />
          </div>
          <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">
            Donations switch on as soon as an owner pastes the keys from the masjid’s Stripe account.
          </p>
        </div>
      </div>
      <OwnerOnlyNote what="add the Stripe keys" />
    </section>
  );
}
