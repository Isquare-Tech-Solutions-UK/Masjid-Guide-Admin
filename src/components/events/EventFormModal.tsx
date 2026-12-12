'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Event } from '@/types';
import WebModal from '@/components/ui/WebModal';
import WebButton from '@/components/ui/WebButton';
import WebField from '@/components/ui/WebField';
import DateField from '@/components/ui/DateField';
import TimeField from '@/components/ui/TimeField';
import Checkbox from '@/components/ui/Checkbox';
import StatusTag from '@/components/ui/StatusTag';
import TypeCombobox from './TypeCombobox';
import RepeatOptions from './RepeatOptions';
import CoverImageField from './CoverImageField';
import PhonePreview, { type PreviewCard } from './PhonePreview';
import { channelsOf, type Channels } from './ChannelPills';
import { useAuth } from '@/contexts/AuthContext';
import { createEvent, getEventTypes, updateEvent } from '@/lib/api/events';
import { ApiError } from '@/lib/api/client';
import { parseTime } from '@/lib/prayer-day';
import {
  dayIso,
  effectiveStatus,
  hhmm,
  occurrences,
  parseLocal,
  reminderLabel,
  repeatLabel,
  toLocalIso,
  weekdayOf,
  type RepeatRule,
} from '@/lib/event-format';

const MAX_TITLE = 60;

interface EventFormModalProps {
  isOpen: boolean;
  /** The event to edit; none for a new event. */
  event?: Event | null;
  onClose: () => void;
  /** Called after a save, with the message for the toast. */
  onSaved: (message: string) => void;
  /** Other upcoming events, for the phone preview. */
  upcoming?: Event[];
  /** Venues used before, offered as suggestions. */
  venues?: string[];
}

interface FormState {
  title: string;
  type: string;
  speaker: string;
  date: string;
  start: string;
  end: string;
  repeat: boolean;
  rule: RepeatRule;
  venue: string;
  description: string;
  link: string;
  channels: Channels;
  notify: boolean;
  applyToFollowing: boolean;
}

function initialState(event?: Event | null): FormState {
  const start = event ? parseLocal(event.date) : null;
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const until = new Date(start ?? tomorrow);
  until.setMonth(until.getMonth() + 3);
  return {
    title: event?.title ?? '',
    type: event?.type ?? '',
    speaker: event?.speaker ?? '',
    date: start ? dayIso(start) : dayIso(tomorrow),
    start: start ? hhmm(start) : '',
    end: event?.endDate ? hhmm(parseLocal(event.endDate)) : '',
    repeat: false,
    rule: { frequency: 'weekly', days: start ? [weekdayOf(start)] : [], monthlyBy: 'date', ends: 'on', until: dayIso(until), count: 10 },
    venue: event?.venue ?? '',
    description: event?.description ?? '',
    link: event?.link ?? '',
    // App and website on by default, TV off: the admin adds it to the screen rotation.
    channels: event ? channelsOf(event) : { app: true, website: true, tv: false },
    notify: true,
    // The list shows a repeating event as one row, so an edit there means the series.
    applyToFollowing: true,
  };
}

function relativeGroup(d: Date, now: Date): string {
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
  const days = Math.floor((d.getTime() - monday.getTime()) / 86_400_000);
  if (days < 7) return 'This week';
  if (days < 14) return 'Next week';
  return d.toLocaleDateString('en-GB', { month: 'long' });
}

const textArea =
  'w-full min-h-[88px] px-[12px] py-[10px] rounded-[8px] bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] outline-none focus:border-[1.5px] focus:border-[var(--color-border-brand)] font-inter text-[14px] leading-[20px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)] resize-y';
const fieldLabel = 'font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-primary)]';
const helper = 'font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]';

/** New event (Figma 04.03 / 04.04) and Update event (04.06), with the live phone preview. */
type FieldKey = 'title' | 'speaker' | 'date' | 'start' | 'end' | 'venue' | 'description' | 'repeat';

/** Server field names to the field that shows the message. */
const SERVER_FIELDS: Record<string, FieldKey> = {
  title: 'title', speaker: 'speaker', date: 'date', endDate: 'end', venue: 'venue', description: 'description',
  repeat: 'repeat', repeatDays: 'repeat', repeatUntil: 'repeat', repeatCount: 'repeat',
};

/** Brings the first field with an error into view inside the dialog's scrolling body, without moving the dialog. */
function revealFirstError() {
  requestAnimationFrame(() => {
    const field = document.querySelector<HTMLElement>('[role="dialog"] [aria-invalid="true"]');
    field?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    field?.focus({ preventScroll: true });
  });
}

export default function EventFormModal({ isOpen, event, onClose, onSaved, upcoming = [], venues = [] }: EventFormModalProps) {
  const { masjid } = useAuth();
  const editing = !!event;
  const status = event ? effectiveStatus(event) : 'draft';
  const live = status === 'published';
  const [form, setForm] = useState<FormState>(() => initialState(event));
  const [types, setTypes] = useState<string[]>([]);
  const [image, setImage] = useState<File | null>(null);
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [saving, setSaving] = useState<null | 'draft' | 'publish'>(null);
  const [failure, setFailure] = useState<string | null>(null);

  useEffect(() => {
    getEventTypes().then(setTypes).catch(() => setTypes([]));
  }, []);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    // Typing in a field clears its message.
    setErrors((e) => (key in e ? { ...e, [key]: undefined } : e));
  };

  const startTime = parseTime(form.start);
  const endTime = form.end.trim() ? parseTime(form.end) : null;
  const first = form.date && startTime ? parseLocal(toLocalIso(form.date, startTime)) : null;

  // The weekday of the first date is always one of the repeat days.
  const rule: RepeatRule = useMemo(() => {
    if (!first) return form.rule;
    const wd = weekdayOf(first);
    return form.rule.days.includes(wd) ? form.rule : { ...form.rule, days: [...form.rule.days, wd] };
  }, [first, form.rule]);

  const repeatText = first && form.repeat ? repeatLabel({ frequency: rule.frequency, interval: 1, days: rule.days, monthlyBy: rule.monthlyBy }, first) : null;
  const seriesText = event?.repeat ? repeatLabel(event.repeat, parseLocal(event.date)) : null;

  const preview = useMemo(() => {
    const now = new Date();
    const timeLine = (s: Date, e: string | null) => `${hhmm(s)}${e ? ` – ${e}` : ''}`;
    const cards: { card: PreviewCard; at: number }[] = [];
    if (first) {
      const dates = form.repeat ? occurrences(first, rule).slice(0, 2) : [first];
      dates.forEach((d, i) =>
        cards.push({
          at: d.getTime() - 1, // the edited event comes first on a tie
          card: {
            key: `me-${i}`,
            day: String(d.getDate()),
            month: d.toLocaleDateString('en-GB', { month: 'short' }),
            type: form.type || null,
            title: form.title.trim(),
            meta: [timeLine(d, endTime), form.venue.trim() || null].filter(Boolean).join(' · '),
            current: i === 0,
            group: relativeGroup(d, now),
          },
        })
      );
    }
    upcoming
      .filter((e) => e.id !== event?.id && channelsOf(e).app)
      .slice(0, 4)
      .forEach((e) => {
        const d = parseLocal(e.date);
        cards.push({
          at: d.getTime(),
          card: {
            key: e.id,
            day: String(d.getDate()),
            month: d.toLocaleDateString('en-GB', { month: 'short' }),
            type: e.type,
            title: e.title,
            meta: [timeLine(d, e.endDate ? hhmm(parseLocal(e.endDate)) : null), e.venue].filter(Boolean).join(' · '),
            group: relativeGroup(d, now),
          },
        });
      });
    // Always show the event being edited; fill the rest with the nearest other events.
    const mineCount = cards.filter((x) => x.card.current !== undefined).length;
    const kept = [...cards.slice(0, mineCount), ...cards.slice(mineCount).sort((x, y) => x.at - y.at).slice(0, Math.max(0, 3 - mineCount))];
    return kept.sort((x, y) => x.at - y.at).map((x) => x.card);
  }, [first, form.repeat, form.title, form.type, form.venue, rule, endTime, upcoming, event?.id]);

  const push = form.channels.app
    ? {
        title: `${editing && live ? 'Event updated' : 'New event'}: ${form.title.trim() || 'Event title'}`,
        body: first
          ? repeatText
            ? `${repeatText} from ${first.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}, ${hhmm(first)}`
            : `${first.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}, ${hhmm(first)}`
          : 'Pick a date and time',
      }
    : null;

  /** A draft needs a title and a time; publishing (or a live event) needs the rest too, as the API checks (MG-218, B12). */
  const validate = (publish: boolean): boolean => {
    const next: typeof errors = {};
    const complete = publish || live;
    if (!form.title.trim()) next.title = 'Give the event a title.';
    else if (form.title.trim().length > MAX_TITLE) next.title = `Keep it to ${MAX_TITLE} characters.`;
    if (!form.date) next.date = 'Pick a date.';
    if (!startTime) next.start = form.start.trim() ? 'Enter a real time, e.g. 19:30.' : 'Add a start time.';
    if (form.end.trim() && !endTime) next.end = 'Enter a real time, e.g. 21:00.';
    else if (startTime && endTime && endTime <= startTime) next.end = 'Ends after it starts.';
    if (complete && !form.speaker.trim()) next.speaker = 'Add the speaker.';
    if (complete && !form.venue.trim()) next.venue = 'Say where it is.';
    if (complete && !form.description.trim()) next.description = 'Add a description.';
    if (form.repeat) {
      if (rule.ends === 'on' && (!rule.until || rule.until <= form.date)) next.repeat = 'Pick an end date after the first date.';
      if (rule.ends === 'after' && (!rule.count || rule.count < 2 || rule.count > 200)) next.repeat = 'Repeat between 2 and 200 times.';
    }
    setErrors(next);
    const ok = Object.keys(next).length === 0;
    if (!ok) revealFirstError();
    return ok;
  };

  const save = async (publish: boolean) => {
    if (!validate(publish) || !startTime) return;
    setSaving(publish ? 'publish' : 'draft');
    setFailure(null);
    const fd = new FormData();
    fd.append('title', form.title.trim());
    fd.append('speaker', form.speaker.trim());
    fd.append('date', toLocalIso(form.date, startTime));
    fd.append('endDate', endTime ? toLocalIso(form.date, endTime) : '');
    fd.append('description', form.description.trim());
    fd.append('venue', form.venue.trim());
    fd.append('link', form.link.trim());
    fd.append('type', form.type.trim());
    fd.append('showOnApp', String(form.channels.app));
    fd.append('showOnWebsite', String(form.channels.website));
    fd.append('showOnTv', String(form.channels.tv));
    if (image) fd.append('images', image);
    if (!editing || status === 'draft') fd.append('status', publish ? 'published' : 'draft');
    if (!editing && form.repeat) {
      fd.append('repeat', rule.frequency);
      if (rule.frequency === 'weekly') fd.append('repeatDays', rule.days.join(','));
      else fd.append('repeatMonthlyBy', rule.monthlyBy);
      if (rule.ends === 'on') fd.append('repeatUntil', rule.until);
      if (rule.ends === 'after') fd.append('repeatCount', String(rule.count));
    }
    if (editing) {
      if (live) fd.append('notifyMembers', String(form.notify && form.channels.app));
      if (event?.repeat) fd.append('applyToFollowing', String(form.applyToFollowing));
    }
    try {
      if (editing && event) await updateEvent(event.id, fd);
      else await createEvent(fd);
      const title = form.title.trim();
      onSaved(
        editing
          ? live
            ? `“${title}” updated.`
            : publish
              ? `“${title}” is published.`
              : `“${title}” saved as a draft.`
          : publish
            ? `“${title}” is published${form.channels.app ? ' and people are told' : ''}.`
            : `“${title}” saved as a draft.`
      );
    } catch (e) {
      // Field errors from the server go under their own fields; only the rest shows at the bottom.
      const fields: Partial<Record<FieldKey, string>> = {};
      if (e instanceof ApiError && e.details) {
        for (const [key, value] of Object.entries(e.details)) {
          const field = SERVER_FIELDS[key];
          if (field && typeof value === 'string' && !fields[field]) fields[field] = value;
        }
      }
      if (Object.keys(fields).length) {
        setErrors(fields);
        revealFirstError();
      } else {
        setFailure(e instanceof ApiError ? e.message : 'Could not save the event. Check your connection and try again.');
      }
    } finally {
      setSaving(null);
    }
  };

  const footerNote = editing && event?.updatedAt
    ? `Last changed ${parseLocal(event.updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} at ${hhmm(parseLocal(event.updatedAt))}.`
    : `People get a reminder 12 hours before ${form.repeat ? 'each date' : 'it starts'}.`;

  const actions = (
    <>
      <WebButton variant="ghost" onClick={onClose} disabled={!!saving}>Cancel</WebButton>
      {editing && live ? (
        <WebButton onClick={() => save(false)} isLoading={saving === 'draft'} disabled={!!saving}>Save changes</WebButton>
      ) : (
        <>
          <WebButton variant="secondary" onClick={() => save(false)} isLoading={saving === 'draft'} disabled={!!saving}>Save as draft</WebButton>
          <WebButton onClick={() => save(true)} isLoading={saving === 'publish'} disabled={!!saving}>Publish</WebButton>
        </>
      )}
    </>
  );

  return (
    <WebModal
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      title={editing ? 'Update event' : 'New event'}
      subtitle={editing && live ? 'Changes appear in the app straight away.' : 'Fill in the details. The preview shows exactly what people will see.'}
      footerNote={footerNote}
      actions={actions}
    >
      <div className="flex flex-col lg:flex-row gap-[32px] items-start">
        <div className="flex-1 min-w-0 w-full flex flex-col gap-[16px]">
          {editing && live && (
            <div className="flex items-center gap-[8px] px-[12px] py-[8px] rounded-[8px] bg-[var(--color-bg-brand-subtle)]">
              <StatusTag tone="live" label="Published" />
              <span className="font-inter text-[13px] leading-[18px] text-[var(--color-text-brand)]">This event is live in the app.</span>
            </div>
          )}

          <WebField
            label="Event title"
            value={form.title}
            maxLength={MAX_TITLE}
            placeholder="e.g. Weekly Tafsir Circle"
            onChange={(e) => set('title', e.target.value)}
            error={errors.title}
            helper={`${form.title.length} / ${MAX_TITLE} characters`}
          />

          <div className="flex flex-col sm:flex-row gap-[16px]">
            <TypeCombobox value={form.type} onChange={(t) => set('type', t)} types={types} onTypesChange={setTypes} />
            <div className="flex-1 min-w-0">
              <WebField
                label="Speaker"
                value={form.speaker}
                placeholder="e.g. Shaykh Yusuf Ahmed"
                onChange={(e) => set('speaker', e.target.value)}
                helper="Needed to publish"
                error={errors.speaker}
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-[16px]">
            <DateField label="Date" value={form.date} onChange={(v) => set('date', v)} error={errors.date} weekday />
            <TimeField label="Starts" value={form.start} onChange={(v) => set('start', v)} placeholder="19:30" error={errors.start} />
            <TimeField label="Ends" value={form.end} onChange={(v) => set('end', v)} placeholder="21:00" error={errors.end} />
          </div>

          {!editing && (
            <div className={form.repeat ? 'flex flex-col gap-[12px] p-[16px] rounded-[12px] bg-[var(--color-bg-canvas)] border border-[var(--color-border-default)]' : ''}>
              <Checkbox
                checked={form.repeat}
                onChange={(v) => set('repeat', v)}
                label="Repeat this event"
                hint={form.repeat ? 'Weekly or monthly — each date gets its own reminder.' : 'Tick to repeat it weekly or monthly.'}
              />
              {form.repeat && <RepeatOptions rule={rule} onChange={(r) => set('rule', r)} first={first} />}
              {errors.repeat && <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-danger)]">{errors.repeat}</p>}
            </div>
          )}

          {editing && seriesText && (
            <div className="flex flex-col gap-[8px] p-[16px] rounded-[12px] bg-[var(--color-bg-canvas)] border border-[var(--color-border-default)]">
              <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">
                Part of a repeating event: <span className="font-medium text-[var(--color-text-primary)]">{seriesText}</span>
              </p>
              <Checkbox
                checked={form.applyToFollowing}
                onChange={(v) => set('applyToFollowing', v)}
                label="Also change every later date"
                hint="Untick to change only this date."
              />
            </div>
          )}

          <WebField
            label="Venue"
            value={form.venue}
            list="event-venues"
            placeholder="e.g. Main hall"
            onChange={(e) => set('venue', e.target.value)}
            error={errors.venue}
          />
          <datalist id="event-venues">
            {venues.map((v) => <option key={v} value={v} />)}
          </datalist>

          <div className="flex flex-col gap-[6px]">
            <label htmlFor="event-description" className={fieldLabel}>Description</label>
            <textarea
              id="event-description"
              className={`${textArea} ${errors.description ? '!border-[var(--color-border-danger)]' : ''}`}
              aria-invalid={errors.description ? true : undefined}
              aria-describedby="event-description-note"
              value={form.description}
              placeholder="What is it about, and who is it for?"
              onChange={(e) => set('description', e.target.value)}
            />
            <p id="event-description-note" className={errors.description ? 'font-inter text-[12px] leading-[16px] text-[var(--color-text-danger)]' : helper}>
              {errors.description ?? 'Needed to publish. Plain text; keep it to two or three sentences.'}
            </p>
          </div>

          <WebField
            label="Booking link (optional)"
            type="url"
            value={form.link}
            placeholder="https://"
            onChange={(e) => set('link', e.target.value)}
            helper="Shows a “Book my place” button in the app"
          />

          <CoverImageField file={image} existingUrl={event?.images?.[0]} onChange={setImage} />

          <div className="flex flex-col gap-[8px]">
            <span className={fieldLabel}>Show on</span>
            <div className="flex flex-wrap gap-[24px]">
              <Checkbox checked={form.channels.app} onChange={(v) => set('channels', { ...form.channels, app: v })} label="Mobile app" />
              <Checkbox checked={form.channels.website} onChange={(v) => set('channels', { ...form.channels, website: v })} label="Website" />
              <Checkbox checked={form.channels.tv} onChange={(v) => set('channels', { ...form.channels, tv: v })} label="Masjid TV" />
            </div>
            <p className={helper}>
              Mobile app and Website are on by default — tick Masjid TV to add it to the screen rotation. App sends a notification; website lists it on the Events page.
            </p>
          </div>

          {editing && live && (
            <div className="px-[12px] py-[10px] rounded-[12px] bg-[var(--color-bg-canvas)]">
              <Checkbox
                checked={form.notify && form.channels.app}
                disabled={!form.channels.app}
                onChange={(v) => set('notify', v)}
                label="Notify people about this change"
              />
            </div>
          )}

          {failure && (
            <p role="alert" className="px-[12px] py-[10px] rounded-[8px] bg-[var(--color-bg-danger-subtle)] font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">
              {failure}
            </p>
          )}
        </div>

        <div className="w-full lg:w-[300px] shrink-0 flex flex-col gap-[12px] lg:sticky lg:top-0">
          <p className="text-center font-inter font-semibold text-[12px] leading-[16px] tracking-[0.4px] uppercase text-[var(--color-text-tertiary)]">Live preview · Mobile app</p>
          <PhonePreview masjidName={masjid?.name ?? 'Your masjid'} push={push} types={types} cards={preview} />
          <p className="text-center font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">
            {form.repeat
              ? 'Updates as you type. Each date shows as its own event in the app, with a reminder 12 hours before.'
              : first
                ? `Updates as you type. Reminder sends ${reminderLabel(toLocalIso(form.date, startTime!))} (12 hours before).`
                : 'Updates as you type.'}
          </p>
        </div>
      </div>
    </WebModal>
  );
}
