'use client';

import { useCallback, useEffect, useId, useState, type ReactNode } from 'react';
import WebButton, { WebLinkButton } from '@/components/ui/WebButton';
import WebField from '@/components/ui/WebField';
import MaskIcon from '@/components/ui/MaskIcon';
import PlanBadge from '@/components/ui/PlanBadge';
import StatusTag, { type StatusTone } from '@/components/ui/StatusTag';
import Toast from '@/components/ui/Toast';
import type { MyMasjidTab } from '@/components/my-masjid/MyMasjidTabs';
import { useAuth } from '@/contexts/AuthContext';
import { getChannels, updateAppSettings } from '@/lib/api/channels';
import { getSettings } from '@/lib/api/settings';
import { fieldError, messageOf, withRequestRef } from '@/lib/api/errors';
import { APP_NAME_MAX, SETUP_CALL_URL, hasStoreLinks, storeLinksText } from '@/lib/channels';
import { planOf, plansWith, type Plan } from '@/lib/plans';
import { usePlanCatalogue } from '@/lib/plan-catalogue';
import { usePreviewContent } from '@/lib/preview-content';
import { useNow } from '@/lib/use-now';
import type { ChannelsApp, ChannelsOverview } from '@/types/channels';
import ChannelsPageTop from './ChannelsPageTop';
import type { ProductView } from './ProductSubNav';
import BrandSwatches from './BrandSwatches';
import AppPhonePreview from './AppPhonePreview';
import ShareAppModal from './ShareAppModal';
import ComparePlansModal from './ComparePlansModal';

const STATUS: Record<ChannelsApp['status'], { label: string; tone: StatusTone }> = {
  not_started: { label: 'Set up with our team', tone: 'draft' },
  in_review: { label: 'In review', tone: 'ongoing' },
  live: { label: 'Live', tone: 'live' },
};

/** "App Store and Google Play · Version 2.0.0 · 1,248 people have it" */
function appLine(app: ChannelsApp): string {
  if (app.status === 'not_started') return 'Our team sets it up with you and publishes it. Book a short call to get started.';
  if (app.status === 'in_review') return 'With Apple and Google for review — it usually takes a few days.';
  const people = `${app.installs.toLocaleString('en-GB')} ${app.installs === 1 ? 'person has' : 'people have'} it`;
  return ['App Store and Google Play', app.version ? `Version ${app.version}` : null, people].filter(Boolean).join(' · ');
}

/** One store's line in App store details. */
function storeLine(app: ChannelsApp, url: string | null): string {
  if (app.status === 'not_started') return 'Not published yet';
  if (app.status === 'in_review') return 'In review';
  if (!url) return 'Live · link not added yet';
  return `Live${app.version ? ` · version ${app.version}` : ''}`;
}

/**
 * My Masjid → Application, Pages & Screens → Application (Figma 09.26, 09.03):
 * the app's name and brand colour with a live preview, its store details and
 * the plan it comes with.
 */
export default function ApplicationView({ onTab, onView }: { onTab: (tab: MyMasjidTab) => void; onView: (view: ProductView) => void }) {
  usePlanCatalogue();
  const { masjid } = useAuth();
  const nameId = useId();
  const colourLabel = useId();
  const [data, setData] = useState<ChannelsOverview | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string>();
  const [name, setName] = useState('');
  const [colour, setColour] = useState('#077734');
  const [saving, setSaving] = useState(false);
  const [nameError, setNameError] = useState<string>();
  const [saveError, setSaveError] = useState<string>();
  const [modal, setModal] = useState<'share' | 'plans' | null>(null);
  const [linksCopied, setLinksCopied] = useState(false);
  const [toast, setToast] = useState<{ message: string; undo?: () => void } | null>(null);

  const show = useCallback((next: ChannelsOverview) => {
    setData(next);
    setName(next.app.name);
    setColour(next.app.brandColour);
  }, []);

  const load = useCallback(() => {
    getChannels().then(show)
      .catch((err: unknown) => setLoadError(withRequestRef(messageOf(err, 'Your app couldn’t be loaded.'), err)));
    getSettings().then((s) => setLogoUrl(s.logoUrl ?? null)).catch(() => setLogoUrl(null));
  }, [show]);

  useEffect(load, [load]);

  const now = useNow();
  const content = usePreviewContent(masjid?.name ?? 'Your masjid', now);
  const retry = () => { setLoadError(undefined); load(); };
  const clearToast = useCallback(() => setToast(null), []);

  const save = async (appName: string, brandColour: string, undoable: boolean) => {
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
        message: 'Application saved · Phones update within a few minutes',
        undo: undoable ? () => { void save(before.appName, before.brandColour, false); } : undefined,
      });
    } catch (err) {
      const field = fieldError(err, 'appName');
      if (field) setNameError(field);
      else setSaveError(withRequestRef(messageOf(err, fieldError(err, 'brandColour') ?? 'Your app settings couldn’t be saved. Try again.'), err));
    } finally {
      setSaving(false);
    }
  };

  const copyLinks = async () => {
    if (!data) return;
    if (!hasStoreLinks(data.app)) { setModal('share'); return; }
    try {
      await navigator.clipboard.writeText(storeLinksText(data.app));
      setLinksCopied(true);
      setTimeout(() => setLinksCopied(false), 2000);
    } catch {
      setModal('share');
    }
  };

  const plan: Plan = planOf(data?.plan);
  const app = data?.app;
  const dirty = !!app && (name.trim() !== app.name || colour !== app.brandColour);
  const shownName = name.trim() || app?.name || '';
  const storeName = app ? `${app.name}${content.town ? ` — ${content.town}` : ''}` : '';

  return (
    <div className="flex flex-col gap-[24px]">
      <ChannelsPageTop
        view="app"
        onTab={onTab}
        onView={onView}
        subtitle="Your masjid’s own app on the App Store and Google Play. Our team publishes it and its updates for you."
      />

      {loadError ? (
        <div className="flex flex-col items-start gap-[12px] p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
          <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">{loadError}</p>
          <WebButton variant="secondary" size="sm" onClick={retry}>Try again</WebButton>
        </div>
      ) : !app ? (
        <div className="flex flex-col gap-[24px]" aria-busy="true" aria-label="Loading">
          <div className="h-[100px] rounded-[20px] bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] animate-pulse" />
          <div className="flex flex-wrap gap-[24px]">
            <div className="flex-[2_1_520px] h-[400px] rounded-[20px] bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] animate-pulse" />
            <div className="flex-[1_1_320px] h-[600px] rounded-[20px] bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] animate-pulse" />
          </div>
        </div>
      ) : (
        <>
          <section className="flex flex-wrap items-center gap-[16px] p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
            <span className="size-[40px] shrink-0 rounded-[12px] bg-[var(--color-bg-brand-subtle)] flex items-center justify-center text-[var(--color-text-brand)]">
              <MaskIcon src="/icons/line/mobile.svg" size={22} />
            </span>
            <div className="flex-[1_1_280px] min-w-0 flex flex-col gap-[4px]">
              <div className="flex flex-wrap items-center gap-[8px]">
                <h2 className="font-urbanist font-semibold text-[20px] leading-[28px] text-[var(--color-text-primary)] break-words">{app.name}</h2>
                <StatusTag tone={STATUS[app.status].tone} label={STATUS[app.status].label} />
              </div>
              <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">{appLine(app)}</p>
            </div>
            <div className="flex flex-wrap gap-[12px]">
              {app.status === 'not_started' ? (
                <WebLinkButton href={SETUP_CALL_URL} external>Book a set-up call</WebLinkButton>
              ) : (
                <>
                  <WebButton variant="secondary" onClick={() => setModal('share')}>
                    <MaskIcon src="/icons/line/document-download.svg" size={16} />
                    Get QR code
                  </WebButton>
                  <WebButton onClick={copyLinks} aria-live="polite">
                    <MaskIcon src="/icons/line/link.svg" size={16} />
                    {linksCopied ? 'Copied' : 'Copy store links'}
                  </WebButton>
                </>
              )}
            </div>
          </section>

          <div className="flex flex-wrap items-start gap-[24px]">
            <div className="flex-[2_1_520px] min-w-0 flex flex-col gap-[24px]">
              <Card title="Name & colour" subtitle="How the app looks on people’s phones.">
                <div className="flex flex-col items-start gap-[16px] w-full">
                  <div className="w-full">
                    <WebField
                      id={nameId}
                      label="App name"
                      value={name}
                      maxLength={Math.max(APP_NAME_MAX, app.name.length)}
                      onChange={(e) => { setName(e.target.value); setNameError(undefined); }}
                      helper={`Shown under the icon on people’s phones. Up to ${APP_NAME_MAX} characters.`}
                      error={nameError}
                    />
                  </div>
                  <div className="flex flex-col gap-[12px]">
                    <p id={colourLabel} className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-primary)]">Brand colour</p>
                    <BrandSwatches value={colour} onChange={setColour} labelId={colourLabel} />
                  </div>
                  <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">
                    Pick one of 5 colours — green is the default. Used for buttons, highlights and the current-prayer row; every colour keeps white text easy to read. Phones update within a few minutes.
                  </p>
                  {saveError && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{saveError}</p>}
                  <WebButton onClick={() => save(name, colour, true)} isLoading={saving} disabled={!dirty}>Save</WebButton>
                </div>
              </Card>

              <Card title="App store details" subtitle="Our team keeps these up to date. Call us to change them.">
                <dl className="grid grid-cols-[minmax(100px,140px)_1fr] gap-x-[16px] gap-y-[16px] w-full">
                  <Detail label="App Store" value={storeLine(app, app.appStoreUrl)} />
                  <Detail label="Google Play" value={storeLine(app, app.playStoreUrl)} />
                  <Detail label="Store name" value={storeName} />
                </dl>
              </Card>

              <Card title="Your plan">
                <div className="flex flex-col items-start gap-[16px]">
                  <div className="flex flex-wrap items-center gap-[8px]">
                    <span className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">Application is included in</span>
                    {plansWith('product.app').map((p) => <PlanBadge key={p} plan={p} />)}
                  </div>
                  <div className="flex flex-wrap items-center gap-[8px]">
                    <span className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">You’re on</span>
                    <PlanBadge plan={plan} />
                  </div>
                  <button type="button" onClick={() => setModal('plans')} className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-brand)] hover:underline">Compare plans</button>
                  <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">Plans are a draft and may change.</p>
                </div>
              </Card>
            </div>

            <aside className="flex-[1_1_320px] min-w-0 lg:sticky lg:top-[96px]">
              <Card title="Preview — updates as you choose">
                <div className="flex flex-col items-center gap-[16px] w-full p-[24px] rounded-[12px] bg-[var(--color-bg-surface-subtle)]">
                  <AppPhonePreview name={shownName} colour={colour} logoUrl={logoUrl} content={content} />
                  <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-primary)] text-center">Your app name and brand colour, as people see them</p>
                </div>
              </Card>
            </aside>
          </div>
        </>
      )}

      {modal === 'share' && app && (
        <ShareAppModal app={app} logoUrl={logoUrl} onClose={() => setModal(null)} onSaved={(next) => { show(next); setToast({ message: 'Share details saved' }); }} />
      )}
      {modal === 'plans' && <ComparePlansModal plan={plan} onClose={() => setModal(null)} />}

      <Toast message={toast?.message ?? null} onDone={clearToast} duration={toast?.undo ? 6000 : 5000}
        action={toast?.undo ? { label: 'Undo', onClick: toast.undo } : undefined} />
    </div>
  );
}

function Card({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col items-start gap-[20px] p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
      <div className="flex flex-col gap-[4px]">
        <h2 className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">{title}</h2>
        {subtitle && <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">{label}</dt>
      <dd className="font-inter text-[13px] leading-[18px] text-[var(--color-text-primary)] break-words">{value}</dd>
    </>
  );
}
