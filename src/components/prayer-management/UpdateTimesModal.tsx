'use client';

import { useEffect, useMemo, useState } from 'react';
import WebModal from '@/components/ui/WebModal';
import WebButton from '@/components/ui/WebButton';
import DateField from '@/components/ui/DateField';
import TimeField from '@/components/ui/TimeField';
import Tabs from '@/components/ui/Tabs';
import MaskIcon from '@/components/ui/MaskIcon';
import { bulkCreatePrayerTimes, getPrayerTimes, getStandingJumuah, setStandingJumuah } from '@/lib/api/prayer-times';
import { messageOf, withRequestRef } from '@/lib/api/errors';
import {
  PRAYERS, addDays, computedHijri, daysBetween, fromIso, isBefore, isFriday, isoDay, parseTime, savedHijri,
  type PrayerKey,
} from '@/lib/prayer-day';
import type { JumuahTimeEntry, PrayerTimeResponse, PrayersData } from '@/types/prayer-times';

interface UpdateTimesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
  /** First and last day to start with (YYYY-MM-DD); a week from today by default. */
  from?: string;
  to?: string;
}

type Daily = Record<PrayerKey, { athan: string; jamah: string }>;
type Slot = { khutbah: string; jamah: string };

const MAX_JUMUAH = 5;
const MAX_DAYS = 366;
const emptyDaily = (): Daily =>
  Object.fromEntries(PRAYERS.map((p) => [p.key, { athan: '', jamah: '' }])) as Daily;

/** Saved Jumu'ah slots as form rows; older days keep the khutbah time as "begins". */
function toSlots(entries: JumuahTimeEntry[] | null | undefined): Slot[] {
  if (!entries?.length) return [{ khutbah: '', jamah: '' }];
  return entries.map((e) => ({ khutbah: e.khutbah || e.begins || '', jamah: e.jamah || '' }));
}

const fridayName = (iso: string) => fromIso(iso).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

/**
 * Update times for a range of days (Figma 03.02 daily, 03.03 Jumu'ah).
 * A field left empty keeps each day's current time.
 */
export default function UpdateTimesModal({ isOpen, onClose, onSaved, from: initialFrom, to: initialTo }: UpdateTimesModalProps) {
  const today = isoDay(new Date());
  const [from, setFrom] = useState(initialFrom ?? today);
  const [to, setTo] = useState(initialTo ?? addDays(initialFrom ?? today, 6));
  const [tab, setTab] = useState<'daily' | 'jumuah'>('daily');
  const [daily, setDaily] = useState<Daily>(emptyDaily);
  const [slots, setSlots] = useState<Slot[]>([{ khutbah: '', jamah: '' }]);
  const [slotsTouched, setSlotsTouched] = useState(false);
  const [saveAsUsual, setSaveAsUsual] = useState(false);
  const [saved, setSaved] = useState<Map<string, PrayerTimeResponse>>(new Map());
  const [loadedRange, setLoadedRange] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const rangeOk = from <= to && daysBetween(from, to).length <= MAX_DAYS;
  const dates = useMemo(() => (rangeOk ? daysBetween(from, to) : []), [from, to, rangeOk]);
  const fridays = dates.filter(isFriday);
  const loading = loadedRange !== `${from}|${to}`;

  // Load what is already saved in the range: it fills the placeholders and the kept times.
  useEffect(() => {
    if (!isOpen || !rangeOk) return;
    let alive = true;
    const key = `${from}|${to}`;
    Promise.all([
      getPrayerTimes({ startDate: from, endDate: to, size: MAX_DAYS }),
      getStandingJumuah().catch(() => [] as JumuahTimeEntry[]),
    ]).then(([list, standing]) => {
      if (!alive) return;
      const map = new Map(list.content.map((d) => [d.date, d]));
      setSaved(map);
      setLoadedRange(key);
      if (!slotsTouched) {
        const friday = list.content.find((d) => isFriday(d.date) && d.jumuahTimes?.length);
        setSlots(toSlots(friday?.jumuahTimes ?? standing));
      }
    }).catch((err) => {
      if (!alive) return;
      setSaved(new Map());
      setLoadedRange(key);
      setError(withRequestRef(messageOf(err, 'Saved times could not be loaded.'), err));
    });
    return () => { alive = false; };
    // slotsTouched only decides whether to prefill; a change to it must not reload.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, from, to, rangeOk]);

  const first = dates.map((d) => saved.get(d)).find(Boolean) ?? null;

  /* ── Checks ── */
  const fieldError = (raw: string) => (raw.trim() && !parseTime(raw) ? 'Use HH:MM, e.g. 13:15' : undefined);

  const dailyErrors: Partial<Record<`${PrayerKey}.${'athan' | 'jamah'}`, string>> = {};
  for (const { key } of PRAYERS) {
    const a = fieldError(daily[key].athan);
    const j = key === 'sunrise' ? undefined : fieldError(daily[key].jamah);
    if (a) dailyErrors[`${key}.athan`] = a;
    if (j) dailyErrors[`${key}.jamah`] = j;
  }

  const slotErrors = slots.map((s, i) => {
    const out: { khutbah?: string; jamah?: string } = {};
    if (i === 0) out.khutbah = fieldError(s.khutbah);
    const j = parseTime(s.jamah);
    if (!s.jamah.trim()) out.jamah = 'Add the salah time';
    else if (!j) out.jamah = 'Use HH:MM, e.g. 13:15';
    else if (i > 0) {
      const prev = parseTime(slots[i - 1].jamah);
      if (prev && !isBefore(prev, j)) out.jamah = `Must be after Jumu’ah ${i} (${prev})`;
    }
    return out;
  });
  const jumuahInvalid = slotsTouched && slotErrors.some((e) => e.khutbah || e.jamah);

  /** Each day's times after this change, or the problems that stop the save. */
  const plan = useMemo(() => {
    const problems: string[] = [];
    const days = dates.map((date) => {
      const current = saved.get(date);
      const prayers = {} as PrayersData;
      for (const { key, label } of PRAYERS) {
        const athan = parseTime(daily[key].athan) ?? current?.prayers?.[key]?.athan ?? '';
        const jamah = key === 'sunrise' ? undefined : parseTime(daily[key].jamah) ?? current?.prayers?.[key]?.jamah ?? '';
        prayers[key] = key === 'sunrise' ? { athan } : { athan, jamah };
        if (!athan || (key !== 'sunrise' && !jamah)) problems.push(`missing:${date}`);
        else if (jamah && isBefore(jamah, athan)) problems.push(`${label} Jama’ah (${jamah}) is before Begins (${athan}) on ${fromIso(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}.`);
      }
      return { date, current, prayers };
    });
    const missing = new Set(problems.filter((p) => p.startsWith('missing:'))).size;
    const order = problems.filter((p) => !p.startsWith('missing:'));
    if (missing) order.unshift(`${missing} ${missing === 1 ? 'day has' : 'days have'} no saved times yet, so every Begins and Jama’ah time is needed for ${missing === 1 ? 'it' : 'them'}.`);
    return { days, problems: [...new Set(order)] };
  }, [dates, saved, daily]);

  const canSave = rangeOk && !loading && !saving;

  const save = async () => {
    setSubmitted(true);
    setError(null);
    if (Object.keys(dailyErrors).length) { setTab('daily'); return; }
    if (jumuahInvalid) { setTab('jumuah'); return; }
    if (plan.problems.length) { setTab('daily'); return; }

    // Every congregation shares Jumu'ah 1's khutbah time.
    const khutbah = parseTime(slots[0].khutbah);
    const jumuah: JumuahTimeEntry[] = slots.map((s) => ({ ...(khutbah ? { khutbah } : {}), jamah: parseTime(s.jamah) as string }));

    setSaving(true);
    try {
      const result = await bulkCreatePrayerTimes({
        prayerTimes: plan.days.map(({ date, current, prayers }) => ({
          date,
          hijriDate: savedHijri(current) ?? computedHijri(date),
          prayers,
          jumuahTimes: isFriday(date)
            ? slotsTouched ? jumuah : current?.jumuahTimes ?? undefined
            : undefined,
        })),
      });
      if (saveAsUsual && slotsTouched) await setStandingJumuah(jumuah);
      if (result.failed > 0) {
        setError(`${result.failed} of ${plan.days.length} days could not be saved. Check the times and try again.`);
        return;
      }
      onSaved();
    } catch (err) {
      setError(withRequestRef(messageOf(err, 'The times could not be saved.'), err));
    } finally {
      setSaving(false);
    }
  };

  const setField = (key: PrayerKey, field: 'athan' | 'jamah', value: string) =>
    setDaily((d) => ({ ...d, [key]: { ...d[key], [field]: value } }));

  const editSlot = (i: number, field: keyof Slot, value: string) => {
    setSlotsTouched(true);
    setSlots((s) => s.map((x, j) => (j === i ? { ...x, [field]: value } : x)));
  };

  const subtitle = tab === 'daily'
    ? 'Choose a date range, then set Begins and Jama’ah. Leave a field empty to keep the current time.'
    : fridays.length
      ? `Fridays in this range: ${fridays.slice(0, 4).map(fridayName).join(', ')}${fridays.length > 4 ? ` and ${fridays.length - 4} more` : ''}. Add one row per congregation.`
      : 'There are no Fridays in this range. Pick dates that include a Friday to change Jumu’ah.';

  return (
    <WebModal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title="Update prayer times"
      subtitle={subtitle}
      footerNote={tab === 'daily' ? 'Saved times reach the app within a minute.' : 'People see each Jumu’ah as its own row in the app.'}
      actions={
        <>
          <WebButton variant="ghost" onClick={onClose}>Cancel</WebButton>
          <WebButton onClick={save} isLoading={saving} disabled={!canSave}>Save changes</WebButton>
        </>
      }
    >
      <div className="flex flex-col sm:flex-row gap-[16px]">
        <DateField label="From" value={from} onChange={(v) => { setFrom(v); if (v > to) setTo(v); }} />
        <DateField
          label="To"
          value={to}
          min={from}
          onChange={setTo}
          error={!rangeOk ? (from > to ? 'Pick a day on or after From' : `Pick at most ${MAX_DAYS} days`) : undefined}
        />
      </div>

      <Tabs
        tabs={[{ key: 'daily', label: 'Daily prayers' }, { key: 'jumuah', label: 'Jumu’ah', count: slots.length }]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'daily' ? (
        <div className="flex flex-col gap-[16px]">
          <div className="flex gap-[16px] px-[4px] font-inter font-semibold text-[12px] leading-[16px] tracking-[0.4px] uppercase text-[var(--color-text-tertiary)]">
            <p className="w-[120px] sm:w-[180px] shrink-0">Prayer</p>
            <p className="flex-1">Begins</p>
            <p className="flex-1">Jama’ah</p>
          </div>
          {PRAYERS.map(({ key, label }) => (
            <div key={key} className="flex items-start gap-[16px]">
              <div className="w-[120px] sm:w-[180px] shrink-0 h-[40px] flex items-center gap-[10px]">
                <MaskIcon src={`/icons/home/${key}.svg`} size={24} className="text-[var(--color-text-brand)]" />
                <p className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">{label}</p>
              </div>
              <TimeField
                ariaLabel={`${label} begins`}
                value={daily[key].athan}
                onChange={(v) => setField(key, 'athan', v)}
                placeholder={first?.prayers?.[key]?.athan || 'HH:MM'}
                error={submitted ? dailyErrors[`${key}.athan`] : undefined}
              />
              {key === 'sunrise' ? (
                <TimeField ariaLabel="Sunrise Jama’ah" value="" onChange={() => {}} placeholder="No Jama’ah" disabled />
              ) : (
                <TimeField
                  ariaLabel={`${label} Jama’ah`}
                  value={daily[key].jamah}
                  onChange={(v) => setField(key, 'jamah', v)}
                  placeholder={first?.prayers?.[key]?.jamah || 'HH:MM'}
                  error={submitted ? dailyErrors[`${key}.jamah`] : undefined}
                />
              )}
            </div>
          ))}
          {submitted && plan.problems.length > 0 && !Object.keys(dailyErrors).length && (
            <ul className="flex flex-col gap-[4px] p-[12px] rounded-[12px] bg-[var(--color-bg-warning-subtle)] font-inter text-[13px] leading-[18px] text-[var(--color-text-warning)]">
              {plan.problems.slice(0, 5).map((p) => <li key={p}>{p}</li>)}
              {plan.problems.length > 5 && <li>And {plan.problems.length - 5} more.</li>}
            </ul>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-[16px]">
          {slots.map((slot, i) => (
            <div key={i} className="flex flex-col gap-[12px] p-[16px] rounded-[16px] bg-[var(--color-bg-canvas)]">
              <div className="flex items-center gap-[10px]">
                <MaskIcon src="/icons/ui/salah.svg" size={24} className="text-[var(--color-text-brand)]" />
                <p className="flex-1 font-urbanist font-semibold text-[15px] leading-[22px] text-[var(--color-text-primary)]">Jumu’ah {i + 1}</p>
                {i > 0 && (
                  <button
                    type="button"
                    onClick={() => { setSlotsTouched(true); setSlots((s) => s.filter((_, j) => j !== i)); }}
                    className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-secondary)] hover:text-[var(--color-text-danger)]"
                  >
                    Remove
                  </button>
                )}
              </div>
              <div className="flex flex-col sm:flex-row gap-[16px]">
                {i === 0 ? (
                  <TimeField
                    label="Khutbah begins"
                    value={slot.khutbah}
                    onChange={(v) => editSlot(0, 'khutbah', v)}
                    placeholder="HH:MM"
                    helper="Shown as “Begins” in the app"
                    error={slotsTouched && submitted ? slotErrors[0].khutbah : undefined}
                  />
                ) : (
                  <TimeField
                    label="Khutbah begins"
                    value=""
                    onChange={() => {}}
                    placeholder={parseTime(slots[0].khutbah) ?? '—'}
                    disabled
                    helper="Matches Jumu’ah 1 — edit it there"
                  />
                )}
                <TimeField
                  label="Salah (Jama’ah)"
                  value={slot.jamah}
                  onChange={(v) => editSlot(i, 'jamah', v)}
                  placeholder="HH:MM"
                  helper={i === 0 ? 'Shown in bold in the app' : undefined}
                  error={slotsTouched && (submitted || (i > 0 && slot.jamah.trim())) ? slotErrors[i].jamah : undefined}
                />
              </div>
            </div>
          ))}
          {slots.length < MAX_JUMUAH && (
            <button
              type="button"
              onClick={() => { setSlotsTouched(true); setSlots((s) => [...s, { khutbah: '', jamah: '' }]); }}
              className="flex items-center justify-center gap-[8px] h-[40px] rounded-[12px] border border-dashed border-[var(--color-border-brand)] font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-brand)] hover:bg-[var(--color-bg-brand-subtle)]"
            >
              <MaskIcon src="/icons/ui/plus.svg" size={18} />
              Add another Jumu’ah
            </button>
          )}
          <label className="flex items-center gap-[10px] font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">
            <input type="checkbox" checked={saveAsUsual} onChange={(e) => setSaveAsUsual(e.target.checked)} className="size-[16px] accent-[var(--color-bg-brand)]" />
            Also use these as the usual Jumu’ah times, for Fridays without their own
          </label>
        </div>
      )}

      {error && <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{error}</p>}
    </WebModal>
  );
}
