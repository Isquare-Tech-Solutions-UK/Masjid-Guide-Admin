'use client';

import { useState } from 'react';
import WebModal from '@/components/ui/WebModal';
import WebButton from '@/components/ui/WebButton';
import TimeField from '@/components/ui/TimeField';
import MaskIcon from '@/components/ui/MaskIcon';
import { updatePrayerTime } from '@/lib/api/prayer-times';
import { messageOf, withRequestRef } from '@/lib/api/errors';
import { PRAYERS, fromIso, isBefore, isoDay, parseTime, savedHijri, type PrayerKey } from '@/lib/prayer-day';
import type { PrayerTimeResponse, PrayersData } from '@/types/prayer-times';

interface EditDayModalProps {
  day: PrayerTimeResponse;
  onClose: () => void;
  onSaved: () => void;
}

type Form = Record<PrayerKey, { athan: string; jamah: string }>;

/** Fix one saved day without the range editor (Figma 03.05). */
export default function EditDayModal({ day, onClose, onSaved }: EditDayModalProps) {
  const isToday = day.date === isoDay(new Date());
  const [form, setForm] = useState<Form>(() =>
    Object.fromEntries(PRAYERS.map(({ key }) => [key, { athan: day.prayers?.[key]?.athan ?? '', jamah: day.prayers?.[key]?.jamah ?? '' }])) as Form);
  const [notify, setNotify] = useState(isToday);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const title = `Edit ${fromIso(day.date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}`;
  const hijri = savedHijri(day);

  const errors: Partial<Record<string, string>> = {};
  for (const { key, label } of PRAYERS) {
    const a = parseTime(form[key].athan);
    if (!a) errors[`${key}.athan`] = form[key].athan.trim() ? 'Enter a real time, e.g. 13:15' : 'Add the Begins time';
    if (key === 'sunrise') continue;
    const j = parseTime(form[key].jamah);
    if (!j) errors[`${key}.jamah`] = form[key].jamah.trim() ? 'Enter a real time, e.g. 13:15' : 'Add the Jama’ah time';
    else if (a && isBefore(j, a)) errors[`${key}.jamah`] = `${label} Jama’ah is before Begins (${a})`;
  }
  const valid = Object.keys(errors).length === 0;

  const was = (key: PrayerKey, field: 'athan' | 'jamah') => {
    const before = day.prayers?.[key]?.[field as 'athan'];
    const now = parseTime(form[key][field]);
    return before && now && now !== before ? `Was ${before}` : undefined;
  };
  const changed = PRAYERS.some(({ key }) => was(key, 'athan') || (key !== 'sunrise' && was(key, 'jamah')));

  const save = async () => {
    if (!valid) return;
    setSaving(true);
    setError(null);
    const prayers = Object.fromEntries(PRAYERS.map(({ key }) => [
      key,
      key === 'sunrise' ? { athan: parseTime(form[key].athan) } : { athan: parseTime(form[key].athan), jamah: parseTime(form[key].jamah) },
    ])) as unknown as PrayersData;
    try {
      await updatePrayerTime(day.id, { prayers, notifyMembers: notify && changed });
      onSaved();
    } catch (err) {
      setError(withRequestRef(messageOf(err, 'This day could not be saved.'), err));
    } finally {
      setSaving(false);
    }
  };

  const set = (key: PrayerKey, field: 'athan' | 'jamah', value: string) =>
    setForm((f) => ({ ...f, [key]: { ...f[key], [field]: value } }));

  return (
    <WebModal
      isOpen
      onClose={onClose}
      title={title}
      subtitle={`${hijri ? `${hijri} · ` : ''}Only this day changes.`}
      footerNote="People see the new time within a minute."
      actions={
        <>
          <WebButton variant="ghost" onClick={onClose}>Cancel</WebButton>
          <WebButton onClick={save} isLoading={saving} disabled={!valid || !changed}>Save this day</WebButton>
        </>
      }
    >
      <div className="flex gap-[16px] px-[4px] font-inter font-semibold text-[12px] leading-[16px] tracking-[0.4px] uppercase text-[var(--color-text-tertiary)]">
        <p className="w-[110px] shrink-0">Prayer</p>
        <p className="flex-1">Begins</p>
        <p className="flex-1">Jama’ah</p>
      </div>
      {PRAYERS.map(({ key, label }) => (
        <div key={key} className="flex items-start gap-[16px]">
          <div className="w-[110px] shrink-0 h-[40px] flex items-center gap-[10px]">
            <MaskIcon src={`/icons/prayer/${key}.svg`} size={24} className="text-[var(--color-text-brand)]" />
            <p className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">{label}</p>
          </div>
          <TimeField
            ariaLabel={`${label} begins`}
            value={form[key].athan}
            onChange={(v) => set(key, 'athan', v)}
            placeholder="HH:MM"
            error={errors[`${key}.athan`] && form[key].athan !== (day.prayers?.[key]?.athan ?? '') ? errors[`${key}.athan`] : undefined}
            helper={was(key, 'athan')}
          />
          {key === 'sunrise' ? (
            <TimeField ariaLabel="Sunrise Jama’ah" value="" onChange={() => {}} placeholder="No Jama’ah" disabled />
          ) : (
            <TimeField
              ariaLabel={`${label} Jama’ah`}
              value={form[key].jamah}
              onChange={(v) => set(key, 'jamah', v)}
              placeholder="HH:MM"
              error={errors[`${key}.jamah`]}
              helper={was(key, 'jamah')}
            />
          )}
        </div>
      ))}
      <label className="flex items-center gap-[10px] p-[12px] rounded-[12px] bg-[var(--color-bg-canvas)] cursor-pointer">
        <input
          type="checkbox"
          checked={notify}
          onChange={(e) => setNotify(e.target.checked)}
          className="size-[18px] accent-[var(--color-bg-brand)]"
        />
        <span className="font-inter text-[14px] leading-[20px] text-[var(--color-text-primary)]">
          Notify people about {isToday ? 'today’s' : 'this day’s'} time changes
        </span>
      </label>
      {error && <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{error}</p>}
    </WebModal>
  );
}
