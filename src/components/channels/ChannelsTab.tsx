'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import WebButton from '@/components/ui/WebButton';
import Toast from '@/components/ui/Toast';
import type { MyMasjidTab } from '@/components/my-masjid/MyMasjidTabs';
import { getChannels } from '@/lib/api/channels';
import { getSettings } from '@/lib/api/settings';
import { messageOf, withRequestRef } from '@/lib/api/errors';
import { planOf } from '@/lib/plans';
import { usePlanCatalogue } from '@/lib/plan-catalogue';
import type { ChannelsOverview } from '@/types/channels';
import TvSettingsView from '@/components/tv-settings/TvSettingsView';
import WebsiteView from '@/components/website/WebsiteView';
import ChannelsPageTop from './ChannelsPageTop';
import type { ProductView } from './ProductSubNav';
import PlanStrip from './PlanStrip';
import { ApplicationCard, PagesCard, ScreensCard } from './ProductCards';
import ComparePlansModal from './ComparePlansModal';
import ShareAppModal from './ShareAppModal';
import ApplicationView from './ApplicationView';

function viewOf(value: string | null): ProductView {
  return value === 'app' || value === 'website' || value === 'tv' ? value : 'overview';
}

/**
 * My Masjid → Application, Pages & Screens (Figma section 09): an Overview of
 * the three with the masjid's plan, and a view for each one.
 */
export default function ChannelsTab({ onTab }: { onTab: (tab: MyMasjidTab) => void }) {
  usePlanCatalogue();
  const router = useRouter();
  const view = viewOf(useSearchParams().get('view'));
  const open = (next: ProductView, connect = false) => {
    router.push(next === 'overview' ? '/settings?tab=channels' : `/settings?tab=channels&view=${next}${connect ? '&connect=1' : ''}`, { scroll: true });
  };
  if (view === 'tv') return <TvSettingsView onTab={onTab} onView={open} />;
  if (view === 'website') return <WebsiteView onTab={onTab} onView={open} />;
  if (view === 'app') return <ApplicationView onTab={onTab} onView={open} />;
  return <Overview onTab={onTab} onOpen={open} />;
}

function Overview({ onTab, onOpen }: { onTab: (tab: MyMasjidTab) => void; onOpen: (view: ProductView, connect?: boolean) => void }) {
  const [data, setData] = useState<ChannelsOverview | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string>();
  const [modal, setModal] = useState<'plans' | 'share' | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const load = useCallback(() => {
    getChannels()
      .then(setData)
      .catch((err: unknown) => setLoadError(withRequestRef(messageOf(err, 'Your Application, Pages and Screens couldn’t be loaded.'), err)));
    getSettings().then((s) => setLogoUrl(s.logoUrl ?? null)).catch(() => setLogoUrl(null));
  }, []);

  useEffect(load, [load]);

  const retry = () => { setLoadError(undefined); load(); };
  const clearToast = useCallback(() => setToast(null), []);

  const plan = planOf(data?.plan);
  const allLive = !!data && data.app.status === 'live' && data.website.enabled && data.tv.screens.length > 0;

  return (
    <div className="flex flex-col gap-[24px]">
      <ChannelsPageTop
        view="overview"
        onTab={onTab}
        onView={onOpen}
        subtitle={allLive
          ? 'Your Application, Pages and Screens all show the same information automatically. Manage each one here.'
          : 'Set up your Application, Pages and Screens. Each one shows the same information automatically.'}
      />

      {loadError ? (
        <div className="flex flex-col items-start gap-[12px] p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
          <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">{loadError}</p>
          <WebButton variant="secondary" size="sm" onClick={retry}>Try again</WebButton>
        </div>
      ) : !data ? (
        <div className="flex flex-col gap-[24px]" aria-busy="true" aria-label="Loading">
          <div className="h-[52px] rounded-[14px] bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] animate-pulse" />
          <div className="flex flex-wrap gap-[16px]">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex-[1_1_320px] h-[300px] rounded-[16px] bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] animate-pulse" />
            ))}
          </div>
        </div>
      ) : (
        <>
          <PlanStrip plan={plan} onCompare={() => setModal('plans')} />
          <div className="flex flex-wrap items-stretch gap-[16px]">
            <ApplicationCard app={data.app} plan={plan} onManage={() => onOpen('app')} onShare={() => setModal('share')} />
            <PagesCard website={data.website} plan={plan} onManage={() => onOpen('website')} />
            <ScreensCard theme={data.tv.theme} screens={data.tv.screens} plan={plan} onManage={() => onOpen('tv')} onConnect={() => onOpen('tv', true)} />
          </div>
        </>
      )}

      {modal === 'plans' && <ComparePlansModal plan={plan} onClose={() => setModal(null)} />}
      {modal === 'share' && data && (
        <ShareAppModal app={data.app} logoUrl={logoUrl} onClose={() => setModal(null)} onSaved={(next) => { setData(next); setToast('Share details saved'); }} />
      )}
      <Toast message={toast} onDone={clearToast} />
    </div>
  );
}
