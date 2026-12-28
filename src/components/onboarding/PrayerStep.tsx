'use client';

import { useCallback, useEffect, useState } from 'react';
import WebButton from '@/components/ui/WebButton';
import UpdateTimesModal from '@/components/prayer-management/UpdateTimesModal';
import { getPrayerTimes, getStandingJumuah } from '@/lib/api/prayer-times';
import { messageOf, withRequestRef } from '@/lib/api/errors';
import { isFriday, isoDay } from '@/lib/prayer-day';
import { dayAndDate, jumuahLine, nextTimetableBy, timetableTitle } from '@/lib/onboarding-prayer';
import type { JumuahTimeEntry, PrayerTimeResponse, PrayersData } from '@/types/prayer-times';
import OnboardingCard from './OnboardingCard';
import IconTile from './IconTile';
import StepLoading from './StepLoading';

/** The five prayers of the table; sunrise has no Jama'ah. */
const ROWS: { key: keyof PrayersData; label: string }[] = [
  { key: 'fajr', label: 'Fajr' },
  { key: 'zuhr', label: 'Zuhr' },
  { key: 'asr', label: 'Asr' },
  { key: 'maghrib', label: 'Maghrib' },
  { key: 'isha', label: 'Isha' },
];

interface Loaded {
  today: PrayerTimeResponse | null;
  /** First and last saved day; null when there's no timetable yet. */
  range: { first: string; last: string } | null;
  usualJumuah: JumuahTimeEntry[];
}

async function loadPrayer(day: string): Promise<Loaded> {
  // With no dates the list is newest first: its first entry is the timetable's last day.
  const [today, newest, usual] = await Promise.all([
    getPrayerTimes({ startDate: day, endDate: day, size: 1 }),
    getPrayerTimes({ size: 1 }),
    getStandingJumuah().catch(() => [] as JumuahTimeEntry[]),
  ]);
  const last = newest.content?.[0]?.date ?? null;
  let range: Loaded['range'] = null;
  if (last) {
    const oldest = await getPrayerTimes({ startDate: '2000-01-01', endDate: last, size: 1 });
    range = { first: oldest.content?.[0]?.date ?? last, last };
  }
  return { today: today.content?.[0] ?? null, range, usualJumuah: usual };
}

/** 13.04 · Step 2: today's times from the timetable our team added. Read-only; day-by-day changes stay in Prayer Times. */
export default function PrayerStep({ onBack, onNext }: { onBack: () => void; onNext: () => Promise<void> | void }) {
  const day = isoDay(new Date());
  const [data, setData] = useState<Loaded | null>(null);
  const [loadError, setLoadError] = useState<string>();
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setLoadError(undefined);
    loadPrayer(day)
      .then(setData)
      .catch((err: unknown) => setLoadError(withRequestRef(messageOf(err, 'Your prayer times couldn’t be loaded.'), err)));
  }, [day]);
  useEffect(load, [load]);

  const next = async () => {
    setBusy(true);
    try { await onNext(); } finally { setBusy(false); }
  };

  const jumuah = data ? jumuahLine(isFriday(day) && data.today?.jumuahTimes?.length ? data.today.jumuahTimes : data.usualJumuah) : null;
  const note = [`Today, ${dayAndDate(day)}`, jumuah].filter(Boolean).join(' · ');

  return (
    <OnboardingCard
      eyebrow="Step 2 of 4"
      title="Check your prayer times"
      intro="These are today’s times from the timetable our team added. If they look right, carry on."
      footerLeft={<WebButton variant="secondary" onClick={onBack} disabled={busy}>Back</WebButton>}
      footerRight={<WebButton onClick={next} isLoading={busy} disabled={!data}>Looks right, continue</WebButton>}
    >
      {!data ? (
        <StepLoading error={loadError} onRetry={load} />
      ) : (
        <>
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-[16px] p-[16px] rounded-[12px] bg-[var(--color-bg-surface-subtle)]">
            <IconTile icon="/icons/islamic/salah.svg" />
            <span className="flex-1 min-w-[180px] flex flex-col gap-[2px]">
              <span className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">
                {data.range ? timetableTitle(data.range.first, data.range.last) : 'No timetable yet'}
              </span>
              <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">
                {data.range
                  ? `Added by our team · next timetable needed by ${nextTimetableBy(data.range.last)}`
                  : 'Upload your timetable and the times show in the app straight away.'}
              </span>
            </span>
            <WebButton variant="secondary" size="sm" onClick={() => setUploading(true)}>Upload a new timetable</WebButton>
          </div>

          {data.today ? (
            <div role="table" aria-label="Today’s prayer times" className="rounded-[12px] border border-[var(--color-border-default)] overflow-hidden">
              <div role="row" className="flex items-center px-[16px] py-[10px] bg-[var(--color-bg-surface-subtle)] border-b border-[var(--color-border-default)] font-inter font-semibold text-[12px] leading-[16px] tracking-[0.4px] uppercase text-[var(--color-text-tertiary)]">
                <span role="columnheader" className="flex-1 min-w-0">Prayer</span>
                <span role="columnheader" className="w-[28%] max-w-[140px] shrink-0">Begins</span>
                <span role="columnheader" className="w-[28%] max-w-[140px] shrink-0">Jama’ah</span>
              </div>
              {ROWS.map((r, i) => {
                const p = data.today!.prayers[r.key];
                return (
                  <div role="row" key={r.key} className={`flex items-center px-[16px] py-[12px] font-inter text-[14px] leading-[20px] ${i < ROWS.length - 1 ? 'border-b border-[var(--color-border-default)]' : ''}`}>
                    <span role="cell" className="flex-1 min-w-0 font-medium text-[var(--color-text-primary)]">{r.label}</span>
                    <span role="cell" className="w-[28%] max-w-[140px] shrink-0 text-[var(--color-text-secondary)]">{p?.athan || '—'}</span>
                    <span role="cell" className="w-[28%] max-w-[140px] shrink-0 font-medium text-[var(--color-text-primary)]">{p?.jamah || '—'}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="p-[16px] rounded-[12px] border border-[var(--color-border-default)] font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">
              There are no times for today yet. Upload a timetable, or carry on and add them later in Prayer Times.
            </p>
          )}

          <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">
            {note}. You can change any day later in Prayer Times.
          </p>
        </>
      )}
      {uploading && (
        <UpdateTimesModal isOpen onClose={() => setUploading(false)} onSaved={() => { setUploading(false); load(); }} />
      )}
    </OnboardingCard>
  );
}
