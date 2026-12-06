'use client';

import WebField from '@/components/ui/WebField';
import Checkbox from '@/components/ui/Checkbox';
import type { Channels } from '@/components/events/ChannelPills';
import { MAX_MESSAGE, MAX_TITLE } from '@/lib/announcement-format';

export interface FieldValues {
  title: string;
  message: string;
  link: string;
  channels: Channels;
}

export type FieldErrors = Partial<Record<'title' | 'message' | 'link' | 'channels' | 'when', string>>;

interface AnnouncementFieldsProps {
  values: FieldValues;
  onChange: (values: FieldValues) => void;
  errors: FieldErrors;
  /** Hide the link field (the scheduled edit keeps it as it is). */
  showLink?: boolean;
}

export function validateFields(v: FieldValues): FieldErrors {
  const e: FieldErrors = {};
  if (!v.title.trim()) e.title = 'Give it a title.';
  else if (v.title.trim().length > MAX_TITLE) e.title = `Keep it to ${MAX_TITLE} characters.`;
  if (!v.message.trim()) e.message = 'Write the message.';
  else if (v.message.trim().length > MAX_MESSAGE) e.message = `Keep it to ${MAX_MESSAGE} characters.`;
  if (v.link.trim() && !/^https?:\/\/\S+$/i.test(v.link.trim())) e.link = 'Start the link with https://';
  if (!v.channels.app && !v.channels.website && !v.channels.tv) e.channels = 'Choose at least one place to show it.';
  return e;
}

const fieldLabel = 'font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-primary)]';
const helper = 'font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]';

/** Title, message, link and Show on: shared by the new (05.02) and scheduled (05.07) forms. */
export default function AnnouncementFields({ values, onChange, errors, showLink = true }: AnnouncementFieldsProps) {
  const set = <K extends keyof FieldValues>(k: K, v: FieldValues[K]) => onChange({ ...values, [k]: v });
  return (
    <>
      <WebField
        label="Title"
        value={values.title}
        maxLength={MAX_TITLE}
        placeholder="e.g. Main hall closed after Asr today"
        onChange={(e) => set('title', e.target.value)}
        error={errors.title}
        helper={`${values.title.length} / ${MAX_TITLE} characters`}
      />
      <div className="flex flex-col gap-[6px]">
        <label htmlFor="announcement-message" className={fieldLabel}>Message</label>
        <textarea
          id="announcement-message"
          value={values.message}
          maxLength={MAX_MESSAGE}
          placeholder="What do people need to know?"
          onChange={(e) => set('message', e.target.value)}
          aria-invalid={errors.message ? true : undefined}
          className={`w-full min-h-[88px] px-[12px] py-[10px] rounded-[8px] bg-[var(--color-bg-surface)] outline-none font-inter text-[14px] leading-[20px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)] resize-y border ${errors.message ? 'border-[var(--color-border-danger)]' : 'border-[var(--color-border-default)] focus:border-[1.5px] focus:border-[var(--color-border-brand)]'}`}
        />
        <p className={errors.message ? 'font-inter text-[12px] leading-[16px] text-[var(--color-text-danger)]' : helper}>
          {errors.message ?? `${values.message.length} / ${MAX_MESSAGE} characters`}
        </p>
      </div>
      {showLink && (
        <WebField
          label="Link (optional)"
          type="url"
          value={values.link}
          placeholder="https://"
          onChange={(e) => set('link', e.target.value)}
          error={errors.link}
          helper="Shown as a button under the message"
        />
      )}
      <div className="flex flex-col gap-[8px]">
        <span className={fieldLabel}>Show on</span>
        <div className="flex flex-wrap gap-[24px]">
          <Checkbox checked={values.channels.app} onChange={(v) => set('channels', { ...values.channels, app: v })} label="Mobile app" />
          <Checkbox checked={values.channels.website} onChange={(v) => set('channels', { ...values.channels, website: v })} label="Website" />
          <Checkbox checked={values.channels.tv} onChange={(v) => set('channels', { ...values.channels, tv: v })} label="Masjid TV" />
        </div>
        <p className={errors.channels ? 'font-inter text-[12px] leading-[16px] text-[var(--color-text-danger)]' : helper}>
          {errors.channels ??
            'Mobile app and Website are on by default — tick Masjid TV to show it on the screen. App sends a notification (untick to skip it); website lists it under News.'}
        </p>
      </div>
    </>
  );
}
