'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import WebButton from '@/components/ui/WebButton';
import Toast from '@/components/ui/Toast';
import MyMasjidTabs, { type MyMasjidTab } from '@/components/my-masjid/MyMasjidTabs';
import { useAuth } from '@/contexts/AuthContext';
import { getChannels, switchWebsite, updateWebsiteSettings } from '@/lib/api/channels';
import { getPrayerTimes } from '@/lib/api/prayer-times';
import { fieldError, messageOf, withRequestRef } from '@/lib/api/errors';
import { isoDay } from '@/lib/prayer-day';
import { siteTheme } from '@/lib/site-themes';
import { previewRows } from '@/lib/tv-preview';
import { liveSince, sameSections } from '@/lib/website';
import type { ChannelsWebsite, WebsiteSections } from '@/types/channels';
import type { PrayerTimeResponse } from '@/types/prayer-times';
import SiteFonts from './SiteFonts';
import SitePreview from './SitePreview';
import WebsiteSetupView from './WebsiteSetupView';
import { ManageCard, SectionsCard, WebsiteHeader } from './WebsiteLiveView';
import ChangeLookModal from './ChangeLookModal';
import SwitchOffModal from './SwitchOffModal';

type Modal = 'look' | 'off' | null;

/**
 * My Masjid → App, website & TV → Website (Figma 09.06–09.10): set the
 * website up and switch it on, or manage it once it is live, beside a preview
 * of its home page in the chosen look.
 */
export default function WebsiteView({ onTab }: { onTab: (tab: MyMasjidTab) => void }) {
  const { masjid } = useAuth();
  const [website, setWebsite] = useState<ChannelsWebsite | null>(null);
  const [look, setLook] = useState('classic');
  const [sections, setSections] = useState<WebsiteSections | null>(null);
  const [day, setDay] = useState<PrayerTimeResponse | null>(null);
  const [loadError, setLoadError] = useState<string>();
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [copied, setCopied] = useState(false);
  const [modal, setModal] = useState<Modal>(null);
  const [toast, setToast] = useState<{ message: string; undo?: () => void } | null>(null);

  const show = useCallback((w: ChannelsWebsite) => {
    setWebsite(w);
    setLook(w.look);
    setSections(w.sections);
  }, []);

  const load = useCallback(() => {
    getChannels().then((o) => show(o.website))
      .catch((err: unknown) => setLoadError(withRequestRef(messageOf(err, 'Your website settings couldn’t be loaded.'), err)));
    const today = isoDay(new Date());
    getPrayerTimes({ startDate: today, endDate: today, size: 1 }).then((r) => setDay(r.content[0] ?? null)).catch(() => setDay(null));
  }, [show]);

  useEffect(load, [load]);

  const retry = () => { setLoadError(undefined); load(); };
  const clearToast = useCallback(() => setToast(null), []);

  const now = useMemo(() => new Date(), []);
  const preview = useMemo(() => previewRows(day, now), [day, now]);
  const date = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const masjidName = masjid?.name ?? 'Your masjid';

  const dirty = !!website && !!sections && (look !== website.look || !sameSections(sections, website.sections));

  const failed = (err: unknown, fallback: string) =>
    setError(withRequestRef(messageOf(err, fieldError(err, 'look') ?? fallback), err));

  /** Saves the look and sections; with undo, the toast can put the previous ones back. */
  const save = async (next: { look?: string; sections?: WebsiteSections }, message: string, undoable = true) => {
    if (!website) return;
    const before = { look: website.look, sections: website.sections };
    const saved = await updateWebsiteSettings(next);
    show(saved.website);
    setToast({
      message,
      undo: undoable ? () => { void save(before, 'Change undone', false).catch(() => undefined); } : undefined,
    });
  };

  const saveSetup = async () => {
    if (!sections) return;
    setSaving(true);
    setError(undefined);
    try {
      await save({ look, sections }, 'Website settings saved · Switch it on when you’re ready');
    } catch (err) {
      failed(err, 'Your settings couldn’t be saved. Try again.');
    } finally {
      setSaving(false);
    }
  };

  const switchOn = async () => {
    if (!sections || !website) return;
    setSwitching(true);
    setError(undefined);
    try {
      if (dirty) show((await updateWebsiteSettings({ look, sections })).website);
      show((await switchWebsite(true)).website);
      setToast({ message: `Your website is live · ${website.address}` });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      failed(err, 'Your website couldn’t be switched on. Try again.');
    } finally {
      setSwitching(false);
    }
  };

  const switchOff = async () => {
    show((await switchWebsite(false)).website);
    setModal(null);
    setToast({ message: 'Website switched off · Visitors see “Temporarily unavailable”' });
  };

  /** A switch on the live page: show it at once, save it, and put it back if the save fails. */
  const changeSections = async (next: WebsiteSections) => {
    if (!website) return;
    const before = sections;
    setSections(next);
    setError(undefined);
    try {
      await save({ sections: next }, 'Saved · Visitors see the change now');
    } catch (err) {
      setSections(before);
      failed(err, 'That change couldn’t be saved. Try again.');
    }
  };

  const copy = async () => {
    if (!website) return;
    try {
      await navigator.clipboard.writeText(`https://${website.address}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setToast({ message: `Copy this address: ${website.address}` });
    }
  };

  const live = !!website?.enabled;
  const shownSections = sections;
  const shownLook = live ? website!.look : look;
  const previewProps = { masjidName, address: website?.address ?? '', rows: preview.rows, next: preview.next, date };

  return (
    <div className="flex flex-col gap-[24px]">
      <SiteFonts />
      <PageHeader
        back={{ label: 'App, website & TV', onClick: () => onTab('channels') }}
        eyebrow="Home  /  My Masjid  /  App, website & TV"
        title="My Masjid"
        subtitle={live
          ? 'Your website is live and stays in sync with everything you publish here.'
          : 'Your website shows what you already publish here. Choose a look and what shows, then switch it on.'}
      />
      <MyMasjidTabs active="channels" onChange={onTab} />

      {loadError ? (
        <div className="flex flex-col items-start gap-[12px] p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
          <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">{loadError}</p>
          <WebButton variant="secondary" size="sm" onClick={retry}>Try again</WebButton>
        </div>
      ) : !website || !sections || !shownSections ? (
        <div className="flex flex-wrap gap-[24px]" aria-busy="true" aria-label="Loading">
          <div className="flex-[3_1_520px] flex flex-col gap-[16px]">
            {[160, 320, 260].map((h) => <div key={h} className="rounded-[20px] bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] animate-pulse" style={{ height: h }} />)}
          </div>
          <div className="flex-[2_1_360px] aspect-[16/10] rounded-[16px] bg-[var(--color-bg-surface)] animate-pulse" />
        </div>
      ) : (
        <>
          {live && <WebsiteHeader website={website} copied={copied} onCopy={copy} />}
          <div className="flex flex-wrap items-start gap-[24px]">
            <div className="flex-[3_1_520px] min-w-0 flex flex-col gap-[16px]">
              {live ? (
                <>
                  <ManageCard website={website} onChangeLook={() => setModal('look')} onSwitchOff={() => setModal('off')} />
                  <SectionsCard sections={sections} onChange={changeSections} error={error} />
                </>
              ) : (
                <WebsiteSetupView
                  address={website.address}
                  look={look}
                  sections={sections}
                  onLook={setLook}
                  onSections={setSections}
                  onSave={saveSetup}
                  onSwitchOn={switchOn}
                  saving={saving}
                  switching={switching}
                  dirty={dirty}
                  error={error}
                  preview={previewProps}
                />
              )}
            </div>
            <aside className="flex-[2_1_360px] min-w-0 flex flex-col gap-[12px] lg:sticky lg:top-[96px]">
              <p className="font-inter font-semibold text-[12px] leading-[16px] tracking-[0.4px] uppercase text-[var(--color-text-tertiary)]">
                {live ? 'What visitors see right now' : 'Preview — updates as you choose'}
              </p>
              <SitePreview theme={siteTheme(shownLook)} sections={shownSections} {...previewProps} />
            </aside>
          </div>
        </>
      )}

      {modal === 'look' && website && (
        <ChangeLookModal
          current={website.look}
          preview={{ ...previewProps, sections: website.sections }}
          onClose={() => setModal(null)}
          onSave={async (next) => {
            await save({ look: next }, `Look changed · Visitors see ${siteTheme(next).name} now`);
            setModal(null);
          }}
        />
      )}
      {modal === 'off' && website && (
        <SwitchOffModal summary={liveSince(website)} onClose={() => setModal(null)} onConfirm={switchOff} />
      )}

      <Toast message={toast?.message ?? null} onDone={clearToast} duration={toast?.undo ? 6000 : 5000}
        action={toast?.undo ? { label: 'Undo', onClick: toast.undo } : undefined} />
    </div>
  );
}
