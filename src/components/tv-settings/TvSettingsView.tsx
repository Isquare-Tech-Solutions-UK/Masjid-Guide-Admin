'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import PageHeader from '@/components/ui/PageHeader';
import WebButton from '@/components/ui/WebButton';
import Toast from '@/components/ui/Toast';
import MyMasjidTabs, { type MyMasjidTab } from '@/components/my-masjid/MyMasjidTabs';
import { useAuth } from '@/contexts/AuthContext';
import { getTv, stopEmergency, updateTvDisplay, updateTvTheme } from '@/lib/api/tv';
import { getPrayerTimes } from '@/lib/api/prayer-times';
import { messageOf, withRequestRef } from '@/lib/api/errors';
import { isoDay } from '@/lib/prayer-day';
import { tvTheme } from '@/lib/tv-themes';
import { previewRows } from '@/lib/tv-preview';
import type { TvDisplay, TvOverview, TvScreen } from '@/types/channels';
import type { PrayerTimeResponse } from '@/types/prayer-times';
import ScreensCard from './ScreensCard';
import DisplayCard from './DisplayCard';
import ColoursCard from './ColoursCard';
import EmergencyCard from './EmergencyCard';
import TvPreview from './TvPreview';
import RenameScreenModal from './RenameScreenModal';
import ConnectScreenModal from './ConnectScreenModal';
import ScreenColoursModal from './ScreenColoursModal';
import EmergencyModal from './EmergencyModal';

type Modal = { kind: 'rename'; screen: TvScreen } | { kind: 'connect' } | { kind: 'colours' } | { kind: 'emergency' } | null;

/** Hook: the time now, refreshed every 20 seconds, for the preview's clock and countdown. */
function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 20000);
    return () => clearInterval(t);
  }, []);
  return now;
}

/**
 * My Masjid → App, website & TV → Masjid TV (Figma 09.16–09.23): connected
 * screens, what they show, their colours and the emergency message, beside a
 * preview of the first screen right now.
 */
export default function TvSettingsView({ onTab }: { onTab: (tab: MyMasjidTab) => void }) {
  const { masjid } = useAuth();
  const now = useNow();
  const [tv, setTv] = useState<TvOverview | null>(null);
  const [day, setDay] = useState<PrayerTimeResponse | null>(null);
  const [loadError, setLoadError] = useState<string>();
  const [actionError, setActionError] = useState<string>();
  const startConnecting = useSearchParams().get('connect') === '1';
  const [modal, setModal] = useState<Modal>(startConnecting ? { kind: 'connect' } : null);
  const [stopping, setStopping] = useState(false);
  const [toast, setToast] = useState<{ message: string; undo?: () => void } | null>(null);

  const load = useCallback(() => {
    getTv().then(setTv).catch((err: unknown) => setLoadError(withRequestRef(messageOf(err, 'Your screens couldn’t be loaded.'), err)));
    const today = isoDay(new Date());
    getPrayerTimes({ startDate: today, endDate: today, size: 1 }).then((r) => setDay(r.content[0] ?? null)).catch(() => setDay(null));
  }, []);

  useEffect(load, [load]);

  // Screens check in every few seconds; refresh who's online while the page is open.
  useEffect(() => {
    const t = setInterval(() => { getTv().then(setTv).catch(() => undefined); }, 60000);
    return () => clearInterval(t);
  }, []);

  const retry = () => { setLoadError(undefined); load(); };
  const clearToast = useCallback(() => setToast(null), []);

  const preview = useMemo(() => previewRows(day, now), [day, now]);
  const clock = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const date = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const masjidName = masjid?.name ?? 'Your masjid';

  const changeDisplay = async (key: keyof TvDisplay, value: boolean) => {
    if (!tv) return;
    const before = tv;
    const display = { ...tv.display, [key]: value };
    setTv({ ...tv, display });
    setActionError(undefined);
    try {
      setTv(await updateTvDisplay(display));
    } catch (err) {
      setTv(before);
      setActionError(withRequestRef(messageOf(err, 'That change couldn’t be saved. Try again.'), err));
    }
  };

  const saveTheme = async (theme: string, undoable = true) => {
    const before = tv?.theme;
    const next = await updateTvTheme(theme);
    setTv(next);
    setModal(null);
    setToast({
      message: `Colours saved · ${tvTheme(theme).name} shows on your screens within 10 seconds`,
      undo: undoable && before ? () => { void saveTheme(before, false).catch(() => undefined); } : undefined,
    });
  };

  const stop = async () => {
    setStopping(true);
    setActionError(undefined);
    try {
      setTv(await stopEmergency());
      setToast({ message: 'Emergency message stopped · Screens are back to normal' });
    } catch (err) {
      setActionError(withRequestRef(messageOf(err, 'The message couldn’t be stopped. Try again.'), err));
    } finally {
      setStopping(false);
    }
  };

  const theme = tvTheme(tv?.theme ?? 'emerald');
  const first = tv?.screens[0];
  const emergency = tv?.emergency ?? null;
  const previewLabel = `${first ? `${first.name} screen` : 'Your screens'} right now${emergency ? ' — emergency message' : ''}`;

  return (
    <div className="flex flex-col gap-[24px]">
      <PageHeader
        back={{ label: 'App, website & TV', onClick: () => onTab('channels') }}
        eyebrow="Home  /  My Masjid  /  App, website & TV"
        title="My Masjid"
        subtitle={emergency
          ? 'An emergency message is showing on every screen. Stop it when it’s safe.'
          : 'Show today’s prayer times on screens in the masjid. They update by themselves.'}
      />
      <MyMasjidTabs active="channels" onChange={onTab} />

      {loadError ? (
        <div className="flex flex-col items-start gap-[12px] p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
          <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">{loadError}</p>
          <WebButton variant="secondary" size="sm" onClick={retry}>Try again</WebButton>
        </div>
      ) : !tv ? (
        <div className="flex flex-wrap gap-[24px]" aria-busy="true" aria-label="Loading">
          <div className="flex-[2_1_520px] flex flex-col gap-[16px]">
            {[180, 240, 120].map((h) => <div key={h} className="rounded-[20px] bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] animate-pulse" style={{ height: h }} />)}
          </div>
          <div className="flex-[1_1_320px] aspect-video rounded-[16px] bg-[var(--color-bg-surface)] animate-pulse" />
        </div>
      ) : (
        <div className="flex flex-wrap items-start gap-[24px]">
          <div className="flex-[2_1_520px] min-w-0 flex flex-col gap-[16px]">
            {emergency && <EmergencyCard emergency={emergency} screenCount={tv.screens.length} onShow={() => undefined} onStop={stop} stopping={stopping} />}
            {actionError && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{actionError}</p>}
            <ScreensCard screens={tv.screens} onRename={(screen) => setModal({ kind: 'rename', screen })} onConnect={() => setModal({ kind: 'connect' })} />
            <DisplayCard display={tv.display} onChange={changeDisplay} />
            <ColoursCard theme={theme} onChange={() => setModal({ kind: 'colours' })} />
            {!emergency && <EmergencyCard emergency={null} screenCount={tv.screens.length} onShow={() => setModal({ kind: 'emergency' })} onStop={stop} />}
          </div>
          <aside className="flex-[1_1_320px] min-w-0 flex flex-col gap-[12px] lg:sticky lg:top-[96px]">
            <p className="font-inter font-semibold text-[12px] leading-[16px] tracking-[0.4px] uppercase text-[var(--color-text-tertiary)]">{previewLabel}</p>
            <TvPreview theme={theme} masjidName={masjidName} screenName={first?.name} clock={clock} date={date} rows={preview.rows} next={preview.next} emergency={emergency?.message} />
            {!day && <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">Add today’s prayer times to see them here and on your screens.</p>}
          </aside>
        </div>
      )}

      {modal?.kind === 'rename' && (
        <RenameScreenModal screen={modal.screen} onClose={() => setModal(null)} onSaved={(next, message) => { setTv(next); setModal(null); setToast({ message }); }} />
      )}
      {modal?.kind === 'connect' && tv && (
        <ConnectScreenModal
          suggestedName={tv.screens.length === 0 ? 'Main hall' : ''}
          onClose={() => setModal(null)}
          onConnected={(name) => { setModal(null); setToast({ message: `${name} connected · It shows your prayer times now` }); getTv().then(setTv).catch(() => undefined); }}
        />
      )}
      {modal?.kind === 'colours' && tv && (
        <ScreenColoursModal
          current={tv.theme}
          screenNames={tv.screens.map((s) => s.name)}
          masjidName={masjidName}
          clock={clock}
          date={date}
          rows={preview.rows}
          next={preview.next}
          onClose={() => setModal(null)}
          onSave={(t) => saveTheme(t)}
        />
      )}
      {modal?.kind === 'emergency' && tv && (
        <EmergencyModal screenCount={tv.screens.length} onClose={() => setModal(null)} onShown={(next) => { setTv(next); setModal(null); }} />
      )}

      <Toast message={toast?.message ?? null} onDone={clearToast} duration={toast?.undo ? 6000 : 5000}
        action={toast?.undo ? { label: 'Undo', onClick: toast.undo } : undefined} />
    </div>
  );
}
