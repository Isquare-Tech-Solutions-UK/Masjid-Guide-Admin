'use client';
import { parseServerTime, zoneLabel } from '@/lib/masjid-time';

import { useCallback, useEffect, useMemo, useState } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import WebButton from '@/components/ui/WebButton';
import MaskIcon from '@/components/ui/MaskIcon';
import Toast from '@/components/ui/Toast';
import TodayCard from '@/components/prayer-management/TodayCard';
import MonthTable from '@/components/prayer-management/MonthTable';
import UpdateTimesModal from '@/components/prayer-management/UpdateTimesModal';
import EditDayModal from '@/components/prayer-management/EditDayModal';
import ImportTimetableModal from '@/components/prayer-management/ImportTimetableModal';
import { getPrayerTimes } from '@/lib/api/prayer-times';
import { messageOf, withRequestRef } from '@/lib/api/errors';
import {
  addDays, computedHijri, currentAndNext, daysBetween, fromIso, isoDay, longDate, savedHijri,
} from '@/lib/prayer-day';
import type { PrayerTimeResponse } from '@/types/prayer-times';

type Month = { year: number; month: number }; // month 0-11

const monthStart = ({ year, month }: Month) => isoDay(new Date(year, month, 1));
const monthEnd = ({ year, month }: Month) => isoDay(new Date(year, month + 1, 0));
const shiftMonth = ({ year, month }: Month, by: number): Month => {
  const d = new Date(year, month + by, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
};

/** "Rabiʻ II – Jumada I 1448": the Hijri months a Gregorian month spans. */
function hijriSpan(first: string, last: string): string | null {
  const a = computedHijri(first).split(' ');
  const b = computedHijri(last).split(' ');
  if (a.length < 3 || b.length < 3) return null;
  const monthA = a.slice(1, -1).join(' ');
  const monthB = b.slice(1, -1).join(' ');
  const yearA = a[a.length - 1];
  const yearB = b[b.length - 1];
  if (monthA === monthB) return `${monthA} ${yearB}`;
  return yearA === yearB ? `${monthA} – ${monthB} ${yearB}` : `${monthA} ${yearA} – ${monthB} ${yearB}`;
}

/** The month as a CSV in the import template's columns, so it can be edited and imported again. */
function monthCsv(days: PrayerTimeResponse[]): string {
  const cols = ['date', 'fajr_start', 'fajr_jamaah', 'sunrise', 'zuhr_start', 'zuhr_jamaah', 'asr_start', 'asr_jamaah',
    'maghrib_start', 'maghrib_jamaah', 'isha_start', 'isha_jamaah', 'hijri_date',
    'jumuah_1_khutbah', 'jumuah_1_jamaah', 'jumuah_2_khutbah', 'jumuah_2_jamaah', 'jumuah_3_khutbah', 'jumuah_3_jamaah'];
  const cell = (v: string | null | undefined) => {
    const s = v ?? '';
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows = days.map((d) => {
    const p = d.prayers;
    const j = d.jumuahTimes ?? [];
    return [
      d.date, p.fajr?.athan, p.fajr?.jamah, p.sunrise?.athan, p.zuhr?.athan, p.zuhr?.jamah, p.asr?.athan, p.asr?.jamah,
      p.maghrib?.athan, p.maghrib?.jamah, p.isha?.athan, p.isha?.jamah, savedHijri(d),
      ...[0, 1, 2].flatMap((i) => [j[i]?.khutbah || j[i]?.begins, j[i]?.jamah]),
    ].map(cell).join(',');
  });
  return [cols.join(','), ...rows].join('\r\n') + '\r\n';
}

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export default function PrayerTimesPage() {
  const todayIso = isoDay(new Date());
  const [now, setNow] = useState(() => new Date());
  const [selected, setSelected] = useState(todayIso);
  const [month, setMonth] = useState<Month>(() => ({ year: new Date().getFullYear(), month: new Date().getMonth() }));
  const [day, setDay] = useState<PrayerTimeResponse | null>(null);
  const [dayLoaded, setDayLoaded] = useState<string | null>(null);
  const [monthDays, setMonthDays] = useState<PrayerTimeResponse[]>([]);
  const [monthLoaded, setMonthLoaded] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [update, setUpdate] = useState<{ from?: string; to?: string } | null>(null);
  const [editing, setEditing] = useState<PrayerTimeResponse | null>(null);
  const [importing, setImporting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const clearToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

  // The day card and the month table move on their own.
  useEffect(() => {
    let alive = true;
    getPrayerTimes({ startDate: selected, endDate: selected, size: 1 })
      .then((r) => { if (alive) { setDay(r.content[0] ?? null); setDayLoaded(`${selected}|${reloadKey}`); } })
      .catch((err) => { if (alive) { setDay(null); setDayLoaded(`${selected}|${reloadKey}`); setError(withRequestRef(messageOf(err, 'Prayer times could not be loaded.'), err)); } });
    return () => { alive = false; };
  }, [selected, reloadKey]);

  const monthKey = `${monthStart(month)}|${reloadKey}`;
  useEffect(() => {
    let alive = true;
    getPrayerTimes({ startDate: monthStart(month), endDate: monthEnd(month), size: 31 })
      .then((r) => { if (alive) { setMonthDays(r.content); setMonthLoaded(monthKey); } })
      .catch((err) => { if (alive) { setMonthDays([]); setMonthLoaded(monthKey); setError(withRequestRef(messageOf(err, 'Prayer times could not be loaded.'), err)); } });
    return () => { alive = false; };
  }, [month, monthKey]);

  const rows = useMemo(() => {
    const byDate = new Map(monthDays.map((d) => [d.date, d]));
    return daysBetween(monthStart(month), monthEnd(month)).map((iso) => ({ iso, saved: byDate.get(iso) ?? null }));
  }, [monthDays, month]);

  const isToday = selected === todayIso;
  const { current, next } = currentAndNext(day?.prayers, now);
  const updatedLine = day?.updatedAt
    ? `Last updated${day.updatedByName ? ` by ${day.updatedByName}` : ''} · ${parseServerTime(day.updatedAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} ${zoneLabel()}`
    : null;

  const saved = (message: string) => {
    setUpdate(null);
    setEditing(null);
    setImporting(false);
    setToast(message);
    setReloadKey((k) => k + 1);
  };

  const monthTitle = fromIso(monthStart(month)).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

  return (
    <div className="flex flex-col gap-[24px]">
      <PageHeader
        eyebrow="Home / Prayer Times"
        title="Prayer Times"
        subtitle="Begins and Jama’ah times for every day. People see changes in the app within a minute."
        actions={
          <>
            <WebButton variant="secondary" onClick={() => setImporting(true)}>Import CSV</WebButton>
            <WebButton onClick={() => setUpdate({})}>
              <MaskIcon src="/icons/ui/plus.svg" size={18} />
              Update times
            </WebButton>
          </>
        }
      />

      {error && (
        <p role="alert" className="px-[16px] py-[12px] rounded-[12px] bg-[var(--color-bg-warning-subtle)] font-inter text-[13px] leading-[18px] text-[var(--color-text-warning)]">
          {error}
        </p>
      )}

      <TodayCard
        dateLabel={longDate(selected)}
        hijri={savedHijri(day) ?? computedHijri(selected)}
        isToday={isToday}
        prayers={day?.prayers ?? null}
        current={current}
        next={next}
        updatedLine={updatedLine}
        loading={dayLoaded !== `${selected}|${reloadKey}`}
        onPrev={() => setSelected((d) => addDays(d, -1))}
        onNext={() => setSelected((d) => addDays(d, 1))}
        onToday={() => setSelected(todayIso)}
        onAddTimes={() => setUpdate({ from: selected, to: selected })}
      />

      <MonthTable
        title={monthTitle}
        hijriRange={hijriSpan(monthStart(month), monthEnd(month))}
        days={rows}
        todayIso={todayIso}
        loading={monthLoaded !== monthKey}
        onPrev={() => setMonth((m) => shiftMonth(m, -1))}
        onNext={() => setMonth((m) => shiftMonth(m, 1))}
        onExport={() => download(`prayer-times-${monthStart(month).slice(0, 7)}.csv`, monthCsv(monthDays))}
        onEdit={(iso, savedDay) => (savedDay ? setEditing(savedDay) : setUpdate({ from: iso, to: iso }))}
        onUpload={() => setImporting(true)}
        onTypeIn={() => setUpdate({ from: monthStart(month), to: monthEnd(month) })}
      />

      {update && (
        <UpdateTimesModal
          isOpen
          from={update.from}
          to={update.to}
          onClose={() => setUpdate(null)}
          onSaved={() => saved('Prayer times saved · People will see them within a minute')}
        />
      )}
      {editing && (
        <EditDayModal day={editing} onClose={() => setEditing(null)} onSaved={() => saved('Day saved · People will see the new times within a minute')} />
      )}
      {importing && (
        <ImportTimetableModal
          onClose={() => setImporting(false)}
          onImported={(r) => saved(`Imported ${r.newDays + r.updatedDays} ${r.newDays + r.updatedDays === 1 ? 'day' : 'days'}.${r.problems.length ? ` ${r.problems.length} skipped.` : ''}`)}
        />
      )}
      <Toast message={toast} onDone={clearToast} />
    </div>
  );
}
