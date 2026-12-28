'use client';

import { masjidNow } from '@/lib/masjid-time';
import { useState } from 'react';
import type { Announcement } from '@/types';
import WebModal from '@/components/ui/WebModal';
import WebButton from '@/components/ui/WebButton';
import DateField from '@/components/ui/DateField';
import TimeField from '@/components/ui/TimeField';
import MaskIcon from '@/components/ui/MaskIcon';
import AnnouncementFields, { validateFields, type FieldErrors, type FieldValues } from './AnnouncementFields';
import { channelsOf } from '@/components/events/ChannelPills';
import { updateAnnouncement } from '@/lib/api/announcements';
import { messageOf } from '@/lib/api/errors';
import { parseTime } from '@/lib/prayer-day';
import { dayIso, hhmm, parseLocal, toLocalIso } from '@/lib/event-format';
import { dueIn, people, whenLabel } from '@/lib/announcement-format';

interface ScheduledAnnouncementModalProps {
  announcement: Announcement;
  devices?: number | null;
  onClose: () => void;
  onSaved: (message: string, sent?: Announcement) => void;
  onDelete: () => void;
}

/** Change, send or delete an announcement before it goes out (Figma 05.07). */
export default function ScheduledAnnouncementModal({ announcement: a, devices, onClose, onSaved, onDelete }: ScheduledAnnouncementModalProps) {
  const [values, setValues] = useState<FieldValues>({ title: a.title, message: a.message, link: a.link ?? '', channels: channelsOf(a) });
  const [date, setDate] = useState(a.scheduledAt ? a.scheduledAt.slice(0, 10) : dayIso(new Date()));
  const [time, setTime] = useState(a.scheduledAt ? hhmm(parseLocal(a.scheduledAt)) : '18:00');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState<null | 'save' | 'send'>(null);
  const [failure, setFailure] = useState<string | null>(null);

  const parsed = parseTime(time);
  const iso = date && parsed ? toLocalIso(date, parsed) : null;
  const where = [values.channels.website ? 'the website' : null, values.channels.tv ? 'Masjid TV' : null].filter(Boolean).join(' and ');
  const banner = iso
    ? `This goes out ${dueIn(iso)}${values.channels.app ? ` — a notification to everyone with the app${devices != null ? ` (${people(devices)})` : ''}` : ''}${where ? `${values.channels.app ? ', and it' : ' — it'} shows on ${where}` : ''}.`
    : 'Pick a date and time.';

  const submit = async (sendNow: boolean) => {
    const next = validateFields(values);
    if (!sendNow) {
      if (!iso) next.when = 'Pick a date and a time like 18:00.';
      else if (parseLocal(iso) <= masjidNow()) next.when = 'That time has passed. Pick a later one or send it now.';
    }
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(sendNow ? 'send' : 'save');
    setFailure(null);
    try {
      const saved = await updateAnnouncement(a.id, {
        title: values.title.trim(),
        message: values.message.trim(),
        link: values.link.trim(),
        showOnApp: values.channels.app,
        showOnWebsite: values.channels.website,
        showOnTv: values.channels.tv,
        ...(sendNow ? { status: 'sent' as const } : { scheduledAt: iso! }),
      });
      if (sendNow) {
        const reach = saved.recipientCount ?? devices;
        onSaved(
          values.channels.app ? `Announcement sent${reach != null ? ` to ${people(reach)}` : ''} · Live in the app now` : 'Announcement published · No notification sent',
          saved
        );
      } else {
        onSaved(`Changes saved. It goes out ${whenLabel(iso!)}.`);
      }
    } catch (e) {
      setFailure(messageOf(e, 'Could not save the changes. Try again.'));
      setSaving(null);
    }
  };

  return (
    <WebModal
      isOpen
      onClose={onClose}
      size="md"
      title={a.title}
      subtitle={a.scheduledAt ? `Scheduled for ${parseLocal(a.scheduledAt).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} at ${hhmm(parseLocal(a.scheduledAt))} · not sent yet` : 'Not sent yet'}
      footerNote="You can change or delete it any time before it’s sent."
      actions={
        <>
          <WebButton variant="ghost" onClick={onClose} disabled={!!saving}>Close</WebButton>
          <WebButton variant="secondary" onClick={() => submit(true)} isLoading={saving === 'send'} disabled={!!saving}>Send now instead</WebButton>
          <WebButton onClick={() => submit(false)} isLoading={saving === 'save'} disabled={!!saving}>Save changes</WebButton>
        </>
      }
    >
      <div className="flex items-start gap-[10px] px-[14px] py-[12px] rounded-[12px] bg-[var(--color-bg-info-subtle)] text-[var(--color-text-info)]">
        <MaskIcon src="/icons/line/info-circle.svg" size={18} className="shrink-0 mt-[1px]" />
        <p className="font-inter text-[13px] leading-[18px]">{banner}</p>
      </div>
      <AnnouncementFields values={values} onChange={setValues} errors={errors} />
      <div className="flex flex-col gap-[6px]">
        <div className="flex flex-col sm:flex-row gap-[16px]">
          <DateField label="Date" value={date} onChange={setDate} min={dayIso(new Date())} weekday />
          <TimeField label="Time" value={time} onChange={setTime} placeholder="18:00" />
        </div>
        {errors.when && <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-danger)]">{errors.when}</p>}
      </div>
      <div>
        <WebButton variant="danger" size="sm" onClick={onDelete} disabled={!!saving}>Delete this announcement</WebButton>
      </div>
      {failure && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{failure}</p>}
    </WebModal>
  );
}
