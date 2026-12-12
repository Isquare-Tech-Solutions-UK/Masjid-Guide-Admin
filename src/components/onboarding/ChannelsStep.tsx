'use client';

import { useCallback, useEffect, useState } from 'react';
import WebButton, { WebLinkButton } from '@/components/ui/WebButton';
import ShareAppModal from '@/components/channels/ShareAppModal';
import ConnectScreenModal from '@/components/tv-settings/ConnectScreenModal';
import { getChannels } from '@/lib/api/channels';
import { messageOf, withRequestRef } from '@/lib/api/errors';
import { hasApp as planHasApp, planOf } from '@/lib/plans';
import { usePlanCatalogue } from '@/lib/plan-catalogue';
import { siteTheme } from '@/lib/site-themes';
import { useMasjidLogo } from '@/lib/masjid-logo';
import type { ChannelsOverview } from '@/types/channels';
import OnboardingCard from './OnboardingCard';
import ChannelRow from './ChannelRow';
import StepLoading from './StepLoading';

/** 13.06 · Step 4: the app, website and TV are ready, and how to share them. Same data as 09.02. */
export default function ChannelsStep({ onBack, onFinish }: { onBack: () => void; onFinish: () => Promise<void> | void }) {
  usePlanCatalogue();
  const logoUrl = useMasjidLogo();
  const [data, setData] = useState<ChannelsOverview | null>(null);
  const [loadError, setLoadError] = useState<string>();
  const [modal, setModal] = useState<'share' | 'connect' | null>(null);
  const [busy, setBusy] = useState(false);
  const [finishError, setFinishError] = useState<string>();

  const load = useCallback(() => {
    setLoadError(undefined);
    getChannels()
      .then(setData)
      .catch((err: unknown) => setLoadError(withRequestRef(messageOf(err, 'Your app, website and TV couldn’t be loaded.'), err)));
  }, []);
  useEffect(load, [load]);

  const finish = async () => {
    setBusy(true);
    setFinishError(undefined);
    try { await onFinish(); } catch (err) {
      setFinishError(withRequestRef(messageOf(err, 'That didn’t work. Try again.'), err));
    } finally { setBusy(false); }
  };

  const app = data?.app;
  const hasApp = data ? planHasApp(planOf(data.plan)) : false;
  const screens = data?.tv.screens.length ?? 0;

  return (
    <OnboardingCard
      eyebrow="Step 4 of 4"
      title="Your app, website and TV are ready"
      intro="They all show the same information, so anything you publish appears everywhere at once."
      footerLeft={<WebButton variant="secondary" onClick={onBack} disabled={busy}>Back</WebButton>}
      footerRight={<WebButton onClick={finish} isLoading={busy}>Finish set-up</WebButton>}
    >
      {!data || !app ? (
        <StepLoading error={loadError} onRetry={load} />
      ) : (
        <>
          <ul className="flex flex-col gap-[12px]">
            <ChannelRow
              icon="/icons/line/mobile.svg"
              title="Application"
              chip={
                !hasApp ? { label: 'Not on your plan', tone: 'neutral' }
                  : app.status === 'live' ? { label: 'Live', tone: 'brand' }
                    : app.status === 'in_review' ? { label: 'In review', tone: 'neutral' }
                      : { label: 'Not set up yet', tone: 'neutral' }
              }
              description={
                !hasApp ? 'Your own app in the App Store and Google Play comes with the Starter and Pro plans'
                  : app.status === 'live' ? `“${app.name}” on the App Store and Google Play`
                    : `Our team is getting “${app.name}” into the App Store and Google Play`
              }
              action={hasApp && app.status === 'live' && (
                <WebButton variant="secondary" size="sm" onClick={() => setModal('share')}>Share the app</WebButton>
              )}
            />
            <ChannelRow
              icon="/icons/access/global.svg"
              title="Pages"
              chip={data.website.enabled ? { label: 'Live', tone: 'brand' } : { label: 'Switched off', tone: 'neutral' }}
              description={`${data.website.address} · ${siteTheme(data.website.look).name} look`}
              action={data.website.enabled && (
                <WebLinkButton href={`https://${data.website.address}`} external variant="secondary" size="sm">Open website</WebLinkButton>
              )}
            />
            <ChannelRow
              icon="/icons/line/monitor-mobbile.svg"
              title="Screens"
              chip={screens > 0 ? { label: screens === 1 ? '1 connected' : `${screens} connected`, tone: 'brand' } : { label: 'Not connected yet', tone: 'neutral' }}
              description="Show prayer times and the Jama’ah countdown on a TV in the masjid"
              action={<WebButton variant="secondary" size="sm" onClick={() => setModal('connect')}>Connect a screen</WebButton>}
            />
          </ul>
          <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">
            You can change the app colour, website look and TV screens any time in My Masjid → Application, Pages &amp; Screens.
          </p>
          {finishError && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{finishError}</p>}
        </>
      )}
      {modal === 'share' && app && (
        <ShareAppModal app={app} logoUrl={logoUrl} onClose={() => setModal(null)} onSaved={(next) => setData(next)} />
      )}
      {modal === 'connect' && (
        <ConnectScreenModal
          suggestedName={screens === 0 ? 'Main hall' : `Screen ${screens + 1}`}
          onClose={() => setModal(null)}
          onConnected={() => { setModal(null); load(); }}
        />
      )}
    </OnboardingCard>
  );
}
