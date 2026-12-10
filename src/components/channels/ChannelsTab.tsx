'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import PageHeader from '@/components/ui/PageHeader';
import WebButton from '@/components/ui/WebButton';
import Toast from '@/components/ui/Toast';
import MyMasjidTabs, { type MyMasjidTab } from '@/components/my-masjid/MyMasjidTabs';
import { getChannels, updateAppSettings } from '@/lib/api/channels';
import { getSettings } from '@/lib/api/settings';
import { fieldError, messageOf, withRequestRef } from '@/lib/api/errors';
import { hasStoreLinks, storeLinksText } from '@/lib/channels';
import type { ChannelsOverview } from '@/types/channels';
import MobileAppCard from './MobileAppCard';
import WebsiteCard from './WebsiteCard';
import TvCard from './TvCard';
import ShareAppModal from './ShareAppModal';
import TvSettingsView from '@/components/tv-settings/TvSettingsView';
import WebsiteView from '@/components/website/WebsiteView';

/** My Masjid → App, website & TV (Figma 09.01–09.05, 09.24): the app, website and Masjid TV in one place. */
export default function ChannelsTab({ onTab }: { onTab: (tab: MyMasjidTab) => void }) {
  const router = useRouter();
  const view = useSearchParams().get('view');
  const open = (next: 'tv' | 'website' | null, connect = false) => {
    router.push(next ? `/settings?tab=channels&view=${next}${connect ? '&connect=1' : ''}` : '/settings?tab=channels', { scroll: true });
  };
  const backToTabs = (tab: MyMasjidTab) => { if (tab === 'channels') open(null); else onTab(tab); };
  if (view === 'tv') return <TvSettingsView onTab={backToTabs} />;
  if (view === 'website') return <WebsiteView onTab={backToTabs} />;
  return <ChannelsHub onTab={onTab} onOpen={open} />;
}

function ChannelsHub({ onTab, onOpen }: { onTab: (tab: MyMasjidTab) => void; onOpen: (view: 'tv' | 'website', connect?: boolean) => void }) {
  const [data, setData] = useState<ChannelsOverview | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string>();
  const [name, setName] = useState('');
  const [colour, setColour] = useState('#077734');
  const [saving, setSaving] = useState(false);
  const [nameError, setNameError] = useState<string>();
  const [saveError, setSaveError] = useState<string>();
  const [sharing, setSharing] = useState(false);
  const [linksCopied, setLinksCopied] = useState(false);
  const [toast, setToast] = useState<{ message: string; undo?: () => void } | null>(null);

  const show = useCallback((next: ChannelsOverview) => {
    setData(next);
    setName(next.app.name);
    setColour(next.app.brandColour);
  }, []);

  const load = useCallback(() => {
    getChannels()
      .then(show)
      .catch((err: unknown) => setLoadError(withRequestRef(messageOf(err, 'Your app, website and TV couldn’t be loaded.'), err)));
    getSettings().then((s) => setLogoUrl(s.logoUrl ?? null)).catch(() => setLogoUrl(null));
  }, [show]);

  useEffect(load, [load]);

  const retry = () => {
    setLoadError(undefined);
    load();
  };

  const clearToast = useCallback(() => setToast(null), []);

  const saveApp = async (appName: string, brandColour: string, undoable: boolean) => {
    if (!data) return;
    const before = { appName: data.app.name, brandColour: data.app.brandColour };
    if (!appName.trim()) {
      setNameError('Give the app a name');
      return;
    }
    setSaving(true);
    setNameError(undefined);
    setSaveError(undefined);
    try {
      show(await updateAppSettings({ appName: appName.trim(), brandColour }));
      setToast({
        message: 'App settings saved · Updates in the app within a minute',
        undo: undoable ? () => { void saveApp(before.appName, before.brandColour, false); } : undefined,
      });
    } catch (err) {
      const field = fieldError(err, 'appName');
      if (field) setNameError(field);
      else setSaveError(withRequestRef(messageOf(err, fieldError(err, 'brandColour') ?? 'App settings couldn’t be saved. Try again.'), err));
    } finally {
      setSaving(false);
    }
  };

  const copyLinks = async () => {
    if (!data) return;
    if (!hasStoreLinks(data.app)) {
      setSharing(true);
      return;
    }
    try {
      await navigator.clipboard.writeText(storeLinksText(data.app));
      setLinksCopied(true);
      setTimeout(() => setLinksCopied(false), 2000);
    } catch {
      setSharing(true);
    }
  };

  const allLive = !!data && data.app.status === 'live' && data.website.enabled && data.tv.screens.length > 0;
  const dirty = !!data && (name.trim() !== data.app.name || colour !== data.app.brandColour);

  return (
    <div className="flex flex-col gap-[24px]">
      <PageHeader
        eyebrow="Home  /  My Masjid"
        title="My Masjid"
        subtitle={allLive
          ? 'Your app, website and Masjid TV all show the same information automatically — manage each one here.'
          : 'Set up your app, website and Masjid TV. Each one shows the same information automatically.'}
      />
      <MyMasjidTabs active="channels" onChange={onTab} />

      {loadError ? (
        <div className="flex flex-col items-start gap-[12px] p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
          <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">{loadError}</p>
          <WebButton variant="secondary" size="sm" onClick={retry}>Try again</WebButton>
        </div>
      ) : !data ? (
        <div className="flex flex-col gap-[16px]" aria-busy="true" aria-label="Loading">
          <div className="h-[256px] rounded-[20px] bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] animate-pulse" />
          <div className="flex flex-wrap gap-[16px]">
            {[0, 1].map((i) => (
              <div key={i} className="flex-[1_1_360px] h-[200px] rounded-[20px] bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] animate-pulse" />
            ))}
          </div>
        </div>
      ) : (
        <>
          <MobileAppCard
            app={data.app}
            logoUrl={logoUrl}
            name={name}
            colour={colour}
            onName={(v) => { setName(v); setNameError(undefined); }}
            onColour={setColour}
            onSave={() => saveApp(name, colour, true)}
            saving={saving}
            dirty={dirty}
            nameError={nameError}
            saveError={saveError}
            onShare={() => setSharing(true)}
            onCopyLinks={copyLinks}
            linksCopied={linksCopied}
          />
          <div className="flex flex-wrap items-stretch gap-[16px]">
            <WebsiteCard website={data.website} onManage={() => onOpen('website')} />
            <TvCard theme={data.tv.theme} screens={data.tv.screens} onManage={() => onOpen('tv')} onConnect={() => onOpen('tv', true)} />
          </div>
        </>
      )}

      {sharing && data && (
        <ShareAppModal app={data.app} logoUrl={logoUrl} onClose={() => setSharing(false)} onSaved={(next) => { show(next); setToast({ message: 'Share details saved' }); }} />
      )}

      <Toast
        message={toast?.message ?? null}
        onDone={clearToast}
        duration={toast?.undo ? 6000 : 5000}
        action={toast?.undo ? { label: 'Undo', onClick: toast.undo } : undefined}
      />
    </div>
  );
}
