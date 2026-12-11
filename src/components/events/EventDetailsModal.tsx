'use client';

import type { ReactNode } from 'react';
import type { Event } from '@/types';
import WebModal from '@/components/ui/WebModal';
import WebButton from '@/components/ui/WebButton';
import StatusTag from '@/components/ui/StatusTag';
import MaskIcon from '@/components/ui/MaskIcon';
import ChannelPills, { channelsOf } from './ChannelPills';
import { useAuth } from '@/contexts/AuthContext';
import { STATUS_TAG, dayMonth, effectiveStatus, longDateTime, parseLocal, reminderLabel, repeatLabel } from '@/lib/event-format';

interface EventDetailsModalProps {
  event: Event;
  onClose: () => void;
  onEdit: () => void;
  /** Cancel a published event or delete a draft. */
  onRemove: () => void;
}

function Line({ icon, children }: { icon: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-[10px]">
      <MaskIcon src={icon} size={18} className="shrink-0 mt-[1px] text-[var(--color-text-brand)]" />
      <span className="flex-1 min-w-0 font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)] break-words">{children}</span>
    </div>
  );
}

/** Read-only view of an event (Figma 04.05). */
export default function EventDetailsModal({ event, onClose, onEdit, onRemove }: EventDetailsModalProps) {
  const { masjid } = useAuth();
  const status = effectiveStatus(event);
  const editable = status === 'draft' || status === 'published';
  const by = event.createdByName ? `by ${event.createdByName} ` : '';
  const subtitle = [
    event.createdAt ? `Created ${by}on ${dayMonth(event.createdAt)}` : null,
    event.updatedAt && event.updatedAt !== event.createdAt ? `Last changed ${dayMonth(event.updatedAt)}` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <WebModal
      isOpen
      onClose={onClose}
      size="lg"
      title={event.title}
      subtitle={subtitle || undefined}
      footerNote={status === 'published' ? 'To cancel, use “Cancel event”.' : status === 'draft' ? 'Drafts are not shown to anyone yet.' : 'This event is read-only.'}
      actions={
        <>
          <WebButton variant="ghost" onClick={onClose}>Close</WebButton>
          {editable && (
            <>
              <WebButton variant="danger" onClick={onRemove}>{status === 'draft' ? 'Delete draft' : 'Cancel event'}</WebButton>
              <WebButton onClick={onEdit}>Edit event</WebButton>
            </>
          )}
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-[8px]">
        <StatusTag tone={STATUS_TAG[status].tone} label={STATUS_TAG[status].label} />
        <ChannelPills channels={channelsOf(event)} />
        {event.type && (
          <span className="px-[10px] py-[3px] rounded-full bg-[var(--color-bg-surface-subtle)] font-inter text-[12px] leading-[16px] text-[var(--color-text-secondary)]">{event.type}</span>
        )}
      </div>

      {event.images?.[0] ? (
        <div className="w-full flex justify-center rounded-[12px] overflow-hidden bg-[var(--color-bg-surface-subtle)]">
          {/* eslint-disable-next-line @next/next/no-img-element -- uploaded image URL */}
          <img src={event.images[0]} alt="" className="max-h-[320px] w-auto max-w-full object-contain" />
        </div>
      ) : (
        <div className="relative w-full aspect-[5/1] rounded-[12px] bg-[var(--color-bg-brand-subtle)] overflow-hidden flex items-center justify-center text-[var(--color-text-brand)]">
          <MaskIcon src="/icons/islamic/mosque-01.svg" size={32} />
          <MaskIcon src="/icons/islamic/rub-el-hizb.svg" size={112} className="absolute right-[64px] opacity-[0.12]" />
        </div>
      )}

      <div className="flex flex-col gap-[10px]">
        <Line icon="/icons/line/calendar.svg">{longDateTime(event)}</Line>
        {event.repeat && <Line icon="/icons/line/clock.svg">{repeatLabel(event.repeat, parseLocal(event.date))}</Line>}
        {event.venue && <Line icon="/icons/line/location.svg">{[event.venue, masjid?.name].filter(Boolean).join(', ')}</Line>}
        {event.speaker && <Line icon="/icons/line/user.svg">Speaker: {event.speaker}</Line>}
        {event.link && (
          <Line icon="/icons/line/link.svg">
            Booking:{' '}
            <a href={event.link} target="_blank" rel="noreferrer" className="underline decoration-[var(--color-border-strong)] hover:text-[var(--color-text-brand)]">
              {event.link.replace(/^https?:\/\//, '')}
            </a>
          </Line>
        )}
      </div>

      {event.description && (
        <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)] whitespace-pre-line">{event.description}</p>
      )}

      {status === 'cancelled' ? (
        <div className="flex flex-col gap-[2px] px-[16px] py-[12px] rounded-[12px] bg-[var(--color-bg-danger-subtle)]">
          <span className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-danger)]">
            Cancelled{event.cancelledByName ? ` by ${event.cancelledByName}` : ''}{event.cancelledAt ? ` on ${dayMonth(event.cancelledAt)}` : ''}
          </span>
          {event.cancelReason && <span className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">“{event.cancelReason}”</span>}
        </div>
      ) : (
        channelsOf(event).app && status !== 'completed' && (
          <div className="flex flex-col gap-[2px] px-[16px] py-[12px] rounded-[12px] bg-[var(--color-bg-canvas)]">
            <span className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">{reminderLabel(event.date)}</span>
            <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">
              {status === 'draft' ? 'reminder goes out once published' : event.notificationSent ? 'reminder sent' : 'reminder goes out'}
            </span>
          </div>
        )
      )}
    </WebModal>
  );
}
