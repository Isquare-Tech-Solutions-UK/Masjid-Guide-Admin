'use client';

import { useCallback, useEffect, useState } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import WebButton from '@/components/ui/WebButton';
import Toast from '@/components/ui/Toast';
import MyMasjidTabs, { type MyMasjidTab } from '@/components/my-masjid/MyMasjidTabs';
import { addCategory, addEventType, changeCategory, changeEventType, getQuickSettings } from '@/lib/api/quick-settings';
import { fieldError, messageOf, withRequestRef } from '@/lib/api/errors';
import type { QuickSettings } from '@/types/quick-settings';
import EventTypesCard from './EventTypesCard';
import CategoriesCard from './CategoriesCard';

/** The server's reason for a refused change, from whichever field it names. */
function reason(err: unknown, fallback: string): string {
  return fieldError(err, 'on') ?? fieldError(err, 'newName') ?? fieldError(err, 'name') ?? messageOf(err, fallback);
}

/** My Masjid → Quick settings (Figma 10.01): event types and campaign categories. Changes save straight away. */
export default function QuickSettingsTab({ onTab }: { onTab: (tab: MyMasjidTab) => void }) {
  const [data, setData] = useState<QuickSettings | null>(null);
  const [loadError, setLoadError] = useState<string>();
  const [toast, setToast] = useState<string | null>(null);

  const load = useCallback(() => {
    getQuickSettings().then(setData).catch((err: unknown) => setLoadError(withRequestRef(messageOf(err, 'Quick settings couldn’t be loaded.'), err)));
  }, []);

  useEffect(load, [load]);
  const clearToast = useCallback(() => setToast(null), []);

  /** Runs a change that can't fail quietly: a refusal shows its reason in the toast. */
  const run = async (change: () => Promise<QuickSettings>, done: string) => {
    try {
      setData(await change());
      setToast(done);
    } catch (err) {
      setToast(reason(err, 'That change couldn’t be saved. Try again.'));
    }
  };

  /** For add and rename: errors go back to the field. */
  const save = async (change: () => Promise<QuickSettings>, done: string) => {
    try {
      setData(await change());
      setToast(done);
    } catch (err) {
      throw new Error(reason(err, 'That couldn’t be saved. Try again.'));
    }
  };

  return (
    <div className="flex flex-col gap-[24px]">
      <PageHeader
        eyebrow="Home  /  My Masjid"
        title="My Masjid"
        subtitle="Short lists you can change any time. They fill the choices in your forms and the filters in the app and on the website."
      />
      <MyMasjidTabs active="quick" onChange={onTab} />

      {loadError ? (
        <div className="flex flex-col items-start gap-[12px] p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
          <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">{loadError}</p>
          <WebButton variant="secondary" size="sm" onClick={() => { setLoadError(undefined); load(); }}>Try again</WebButton>
        </div>
      ) : !data ? (
        <div className="flex flex-col gap-[16px]" aria-busy="true" aria-label="Loading">
          {[140, 180].map((h) => <div key={h} className="rounded-[20px] bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] animate-pulse" style={{ height: h }} />)}
        </div>
      ) : (
        <>
          <EventTypesCard
            types={data.eventTypes}
            max={data.maxEventTypes}
            onToggle={(t) => run(() => changeEventType({ name: t.name, on: !t.on }), t.on ? `${t.name} switched off · Not offered for new events` : `${t.name} switched on`)}
            onRename={(t, name) => save(() => changeEventType({ name: t.name, newName: name }), `Renamed to ${name} · Events with this type show the new name`)}
            onAdd={(name) => save(() => addEventType(name), `${name} added`)}
          />
          <CategoriesCard
            categories={data.categories}
            max={data.maxCategories}
            onToggle={(c, on) => run(() => changeCategory({ name: c.name, on }), on ? `${c.name} shows in the app again` : `${c.name} hidden in the app`)}
            onRename={(c, name) => save(() => changeCategory({ name: c.name, newName: name }), `Renamed to ${name} · Campaigns in it show the new name`)}
            onAdd={(name) => save(() => addCategory(name), `${name} added`)}
          />
        </>
      )}

      <Toast message={toast} onDone={clearToast} />
    </div>
  );
}
