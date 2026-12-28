'use client';

import { useCallback, useEffect, useState } from 'react';
import WebButton from '@/components/ui/WebButton';
import Toast from '@/components/ui/Toast';
import type { MyMasjidTab } from '@/components/my-masjid/MyMasjidTabs';
import ChannelsPageTop from '@/components/channels/ChannelsPageTop';
import type { ProductView } from '@/components/channels/ProductSubNav';
import { planOf, type Plan } from '@/lib/plans';
import { usePlanCatalogue } from '@/lib/plan-catalogue';
import { useAuth } from '@/contexts/AuthContext';
import { getChannels, switchWebsite, updateWebsiteSettings } from '@/lib/api/channels';
import { fieldError, messageOf, withRequestRef } from '@/lib/api/errors';
import { siteTheme } from '@/lib/site-themes';
import { usePreviewContent } from '@/lib/preview-content';
import { useNow } from '@/lib/use-now';
import { liveSince, sameSections } from '@/lib/website';
import type { ChannelsWebsite, WebsiteSections } from '@/types/channels';
import SiteFonts from './SiteFonts';
import SitePreview from './SitePreview';
import WebsiteSetupView from './WebsiteSetupView';
import { ManageCard, SectionsCard, WebsiteHeader } from './WebsiteLiveView';
import ChangeLookModal from './ChangeLookModal';
import SwitchOffModal from './SwitchOffModal';

type Modal = 'look' | 'off' | null;

/**
 * My Masjid → Application, Pages & Screens → Pages (Figma 09.06–09.10, 09.28): set the
 * website up and switch it on, or manage it once it is live, beside a preview
 * of its home page in the chosen look.
 */
export default function WebsiteView({ onTab, onView }: { onTab: (tab: MyMasjidTab) => void; onView: (view: ProductView) => void }) {
  usePlanCatalogue();
  const { masjid } = useAuth();
  const [website, setWebsite] = useState<ChannelsWebsite | null>(null);
  const [look, setLook] = useState('classic');
  const [plan, setPlan] = useState<Plan>('free');
  const [sections, setSections] = useState<WebsiteSections | null>(null);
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
    getChannels().then((o) => { setPlan(planOf(o.plan)); show(o.website); })
      .catch((err: unknown) => setLoadError(withRequestRef(messageOf(err, 'Your website settings couldn’t be loaded.'), err)));
  }, [show]);

  useEffect(load, [load]);

  const retry = () => { setLoadError(undefined); load(); };
  const clearToast = useCallback(() => setToast(null), []);

  const now = useNow();
  const content = usePreviewContent(masjid?.name ?? 'Your masjid', now);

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
  const previewProps = { content, address: website?.address ?? '' };

  return (
    <div className="flex flex-col gap-[24px]">
      <SiteFonts />
      <ChannelsPageTop
        view="website"
        onTab={onTab}
        onView={onView}
        subtitle={live
          ? 'Your website is live and stays in sync with everything you publish here.'
          : 'Your website shows what you already publish here. Choose an address and a look, then switch it on.'}
      />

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
                  <ManageCard website={website} plan={plan} onChangeLook={() => setModal('look')} onSwitchOff={() => setModal('off')} />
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
                  plan={plan}
                />
              )}
            </div>
            <aside className="flex-[2_1_360px] min-w-0 flex flex-col gap-[12px] lg:sticky lg:top-[96px]">
              <p className="font-inter font-semibold text-[12px] leading-[16px] tracking-[0.4px] uppercase text-[var(--color-text-tertiary)]">
                {live ? 'What visitors see right now' : 'Preview — updates as you choose'}
              </p>
              <SitePreview theme={siteTheme(shownLook)} sections={shownSections} {...previewProps} />
              {!content.hasPrayerDay && <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">Sample prayer times shown. Add today’s times to see yours here and on your website.</p>}
            </aside>
          </div>
        </>
      )}

      {modal === 'look' && website && (
        <ChangeLookModal
          current={website.look}
          plan={plan}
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
