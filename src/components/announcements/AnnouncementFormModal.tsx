'use client';

import { masjidNow } from '@/lib/masjid-time';
import { useEffect, useMemo, useState } from 'react';
import type { Announcement } from '@/types';
import WebModal from '@/components/ui/WebModal';
import WebButton from '@/components/ui/WebButton';
import DateField from '@/components/ui/DateField';
import TimeField from '@/components/ui/TimeField';
import Switch from '@/components/ui/Switch';
import AnnouncementFields, { validateFields, type FieldErrors, type FieldValues } from './AnnouncementFields';
import AnnouncementsPreview, { type AnnouncementCard } from './AnnouncementsPreview';
import { channelsOf } from '@/components/events/ChannelPills';
import { useAuth } from '@/contexts/AuthContext';
import { createAnnouncement, updateAnnouncement } from '@/lib/api/announcements';
import { getPrayerTimes } from '@/lib/api/prayer-times';
import { messageOf } from '@/lib/api/errors';
import { parseTime } from '@/lib/prayer-day';
import { dayIso, hhmm, parseLocal, toLocalIso } from '@/lib/event-format';
import { people, whenLabel } from '@/lib/announcement-format';

type When = 'now' | 'schedule';

interface AnnouncementFormModalProps {
  /** A draft to finish; none for a new announcement. */
  draft?: Announcement | null;
  /** Start from a sent announcement ("Send a follow-up"). */
  followUpOf?: Announcement | null;
  onClose: () => void;
  /** After a save: the toast message, and the announcement when it was sent now. */
  onSaved: (message: string, sent?: Announcement) => void;
  /** Recent sent announcements, for the phone preview. */
  recent?: Announcement[];
  /** Phones with the app, when known. */
  devices?: number | null;
}

function WhenOption({ on, title, hint, onSelect }: { on: boolean; title: string; hint: string; onSelect: () => void }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      onClick={onSelect}
      className={`flex-1 min-w-[180px] flex items-start gap-[10px] p-[12px] rounded-[12px] text-left transition-colors ${on ? 'border-[1.5px] border-[var(--color-border-brand)] bg-[var(--color-bg-brand-subtle)]' : 'border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] hover:bg-[var(--color-bg-hover)]'}`}
    >
      <span className={`mt-[1px] shrink-0 size-[18px] rounded-full flex items-center justify-center ${on ? 'bg-[var(--color-bg-brand)]' : 'border border-[var(--color-border-strong)]'}`}>
        {on && <span className="size-[7px] rounded-full bg-white" />}
      </span>
      <span className="flex flex-col gap-[2px]">
        <span className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">{title}</span>
        <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{hint}</span>
      </span>
    </button>
  );
}

function initial(draft?: Announcement | null, followUpOf?: Announcement | null): FieldValues {
  if (draft) {
    return { title: draft.title, message: draft.message, link: draft.link ?? '', channels: channelsOf(draft) };
  }
  if (followUpOf) {
    return { title: `Update: ${followUpOf.title}`.slice(0, 60), message: '', link: '', channels: channelsOf(followUpOf) };
  }
  // App and website on by default, TV off: the admin adds it to the screen rotation.
  return { title: '', message: '', link: '', channels: { app: true, website: true, tv: false } };
}

/** New announcement (Figma 05.02 send now, 05.03 scheduled, 05.04 important), also used to finish a draft. */
export default function AnnouncementFormModal({ draft, followUpOf, onClose, onSaved, recent = [], devices }: AnnouncementFormModalProps) {
  const { masjid } = useAuth();
  const [values, setValues] = useState<FieldValues>(() => initial(draft, followUpOf));
  const [important, setImportant] = useState(draft?.important ?? false);
  const [when, setWhen] = useState<When>(draft?.scheduledAt ? 'schedule' : 'now');
  const tomorrow = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return dayIso(d);
  }, []);
  const [date, setDate] = useState(draft?.scheduledAt ? draft.scheduledAt.slice(0, 10) : tomorrow);
  const [time, setTime] = useState(draft?.scheduledAt ? hhmm(parseLocal(draft.scheduledAt)) : '18:00');
  const [maghrib, setMaghrib] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState<null | 'draft' | 'send'>(null);
  const [failure, setFailure] = useState<{ detail: string; asDraft: boolean } | null>(null);

  // Best-time tip: just after Maghrib Jama'ah on the chosen day.
  useEffect(() => {
    if (when !== 'schedule' || !date) return;
    let live = true;
    getPrayerTimes({ startDate: date, endDate: date, size: 1 })
      .then((r) => live && setMaghrib(r.content[0]?.prayers.maghrib?.jamah ?? null))
      .catch(() => live && setMaghrib(null));
    return () => {
      live = false;
    };
  }, [when, date]);

  const setImportantOn = (on: boolean) => {
    setImportant(on);
    // Important ones show first on the screens, so tick Masjid TV with it.
    if (on) setValues((v) => ({ ...v, channels: { ...v.channels, tv: true } }));
  };

  const parsedTime = parseTime(time);
  const scheduledIso = date && parsedTime ? toLocalIso(date, parsedTime) : null;
  const scheduledLabel = scheduledIso
    ? `${parseLocal(scheduledIso).toLocaleDateString('en-GB', { weekday: 'short' })} ${parsedTime}`
    : '';

  const cards: AnnouncementCard[] = [
    {
      key: 'me',
      title: values.title.trim(),
      message: values.message.trim(),
      when: when === 'schedule' && scheduledIso ? whenLabel(scheduledIso) : 'Just now',
      important,
      current: true,
      group: when === 'schedule' && scheduledIso && scheduledIso.slice(0, 10) !== dayIso(new Date()) ? 'Scheduled' : 'Today',
    },
    ...recent
      .filter((a) => a.id !== draft?.id && channelsOf(a).app)
      .slice(0, 3)
      .map((a) => {
        const at = a.sentAt ?? a.createdAt ?? '';
        return {
          key: a.id,
          title: a.title,
          message: a.message,
          when: at ? whenLabel(at) : '',
          important: a.important,
          group: at.slice(0, 10) === dayIso(new Date()) ? 'Today' : 'Earlier',
        };
      }),
  ];

  const push = values.channels.app
    ? { title: `${important ? '⚠️ ' : ''}${values.title.trim() || 'Title'}`, body: values.message.trim() || 'Your message' }
    : null;

  const save = async (asDraft: boolean) => {
    const next = validateFields(values);
    if (!asDraft && when === 'schedule') {
      if (!scheduledIso) next.when = 'Pick a date and a time like 18:00.';
      else if (parseLocal(scheduledIso) <= masjidNow()) next.when = 'That time has passed. Pick a later one or send it now.';
    }
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(asDraft ? 'draft' : 'send');
    setFailure(null);
    const status = asDraft ? 'draft' : when === 'now' ? 'sent' : 'scheduled';
    const body = {
      title: values.title.trim(),
      message: values.message.trim(),
      link: values.link.trim(),
      important,
      showOnApp: values.channels.app,
      showOnWebsite: values.channels.website,
      showOnTv: values.channels.tv,
      status,
      scheduledAt: when === 'schedule' && scheduledIso ? scheduledIso : undefined,
    } as const;
    try {
      const saved = draft ? await updateAnnouncement(draft.id, body) : await createAnnouncement(body);
      if (status === 'sent') {
        const reach = saved.recipientCount ?? devices;
        onSaved(
          values.channels.app
            ? `Announcement sent${reach != null ? ` to ${people(reach)}` : ''} · Live in the app now`
            : 'Announcement published · No notification sent',
          saved
        );
      } else if (status === 'scheduled') {
        onSaved(`Scheduled for ${whenLabel(scheduledIso!)}.`);
      } else {
        onSaved(`“${body.title}” saved as a draft.`);
      }
    } catch (e) {
      setFailure({ detail: messageOf(e, 'Check your connection and try again.'), asDraft });
      setSaving(null);
    }
  };

  const primaryLabel = when === 'schedule' ? (scheduledLabel ? `Schedule for ${scheduledLabel}` : 'Schedule') : important ? 'Send important now' : 'Send now';

  const footerNote =
    when === 'schedule'
      ? 'Scheduled times use UK time (Europe/London).'
      : important
        ? 'Important: red and pinned to the top in the app, and shown first on Masjid TV.'
        : values.channels.app && devices != null
          ? `Goes to everyone with the app (${people(devices)}).`
          : 'Goes to everyone with the app.';

  return (
    <WebModal
      isOpen
      onClose={onClose}
      size="xl"
      title={draft ? 'Finish announcement' : 'New announcement'}
      subtitle="Choose where it shows. People with the app also get a notification."
      footerNote={footerNote}
      actions={
        <>
          <WebButton variant="ghost" onClick={onClose} disabled={!!saving}>Cancel</WebButton>
          <WebButton variant="secondary" onClick={() => save(true)} isLoading={saving === 'draft'} disabled={!!saving}>Save as draft</WebButton>
          <WebButton onClick={() => save(false)} isLoading={saving === 'send'} disabled={!!saving}>{primaryLabel}</WebButton>
        </>
      }
    >
      <div className="flex flex-col lg:flex-row gap-[32px] items-start">
        <div className="flex-1 min-w-0 w-full flex flex-col gap-[16px]">
          <AnnouncementFields values={values} onChange={setValues} errors={errors} />

          <div
            className={`flex items-center gap-[12px] px-[16px] py-[12px] rounded-[12px] transition-colors ${important ? 'bg-[var(--color-bg-danger-subtle)]' : 'bg-[var(--color-bg-canvas)]'}`}
          >
            <div className="flex-1 flex flex-col gap-[2px]">
              <span className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">Mark as important</span>
              <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">
                Use for closures, Janazah and safety notices. Shown in red and pinned to the top.
              </span>
            </div>
            <Switch checked={important} onChange={setImportantOn} label="Mark as important" />
          </div>

          <div className="flex flex-col gap-[8px]">
            <span className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-primary)]">When to send</span>
            <div role="radiogroup" aria-label="When to send" className="flex flex-wrap gap-[12px]">
              <WhenOption on={when === 'now'} title="Send now" hint="People are notified straight away" onSelect={() => setWhen('now')} />
              <WhenOption on={when === 'schedule'} title="Schedule" hint="Pick a date and time" onSelect={() => setWhen('schedule')} />
            </div>
          </div>

          {when === 'schedule' && (
            <div className="flex flex-col gap-[6px]">
              <div className="flex flex-col sm:flex-row gap-[16px]">
                <DateField label="Date" value={date} onChange={setDate} min={dayIso(new Date())} weekday />
                <TimeField
                  label="Time"
                  value={time}
                  onChange={setTime}
                  placeholder="18:00"
                  helper={maghrib ? `Tip: after Maghrib Jama’ah (${maghrib}) gets more opens` : undefined}
                />
              </div>
              {errors.when && <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-danger)]">{errors.when}</p>}
            </div>
          )}

          {failure && (
            <div role="alert" className="flex flex-wrap items-center gap-[12px] px-[16px] py-[12px] rounded-[12px] bg-[var(--color-bg-danger-subtle)] border border-[var(--color-border-danger)]">
              <div className="flex-1 min-w-[200px] flex flex-col gap-[2px]">
                <p className="font-inter font-semibold text-[13px] leading-[18px] text-[var(--color-text-danger)]">
                  {failure.asDraft ? 'We couldn’t save this' : when === 'schedule' ? 'We couldn’t schedule this' : 'We couldn’t send this'}
                </p>
                <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">
                  Nothing was sent, and your writing is still here. {failure.detail}
                </p>
              </div>
              <WebButton variant="secondary" size="sm" onClick={() => save(failure.asDraft)} isLoading={saving !== null}>Try again</WebButton>
            </div>
          )}
        </div>

        <div className="w-full lg:w-[300px] shrink-0 flex flex-col gap-[12px] lg:sticky lg:top-0">
          <p className="text-center font-inter font-semibold text-[12px] leading-[16px] tracking-[0.4px] uppercase text-[var(--color-text-tertiary)]">Live preview · Mobile app</p>
          <AnnouncementsPreview masjidName={masjid?.name ?? 'Your masjid'} push={push} cards={cards} />
          <p className="text-center font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">
            {when === 'schedule' ? 'Updates as you type. The push goes out at the scheduled time.' : 'Updates as you type. The push goes out when you press Send now.'}
          </p>
        </div>
      </div>
    </WebModal>
  );
}
