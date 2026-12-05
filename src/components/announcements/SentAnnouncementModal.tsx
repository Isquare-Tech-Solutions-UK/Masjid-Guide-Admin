'use client';

import type { Announcement } from '@/types';
import WebModal from '@/components/ui/WebModal';
import WebButton from '@/components/ui/WebButton';
import StatusTag from '@/components/ui/StatusTag';
import MaskIcon from '@/components/ui/MaskIcon';
import ChannelPills, { channelsOf } from '@/components/events/ChannelPills';
import { hhmm, parseLocal } from '@/lib/event-format';
import { people, shortName, whenLabel } from '@/lib/announcement-format';

interface SentAnnouncementModalProps {
  announcement: Announcement;
  onClose: () => void;
  onFollowUp: () => void;
  onRemoveWebTv: () => void;
}

/** A sent announcement, read-only, with its reach (Figma 05.06). */
export default function SentAnnouncementModal({ announcement: a, onClose, onFollowUp, onRemoveWebTv }: SentAnnouncementModalProps) {
  const channels = channelsOf(a);
  const at = a.sentAt ?? a.scheduledAt ?? a.createdAt;
  const when = at ? whenLabel(at).replace(' · ', ' at ').replace(/^Today/, 'today').replace(/^Yesterday/, 'yesterday') : null;
  const by = shortName(a.sentByName);
  const subtitle = [
    when ? `Sent ${/^\d|^[A-Z][a-z]{2} /.test(when) ? 'on ' : ''}${when}` : 'Sent',
    channels.app ? `to everyone with the app${a.recipientCount != null ? ` (${people(a.recipientCount)})` : ''}` : null,
    by ? `by ${by}` : null,
  ]
    .filter(Boolean)
    .join(' ');
  const stillShowing = [channels.website ? 'the website' : null, channels.tv ? 'Masjid TV' : null].filter(Boolean).join(' and ');

  return (
    <WebModal
      isOpen
      onClose={onClose}
      size="md"
      title={a.title}
      subtitle={subtitle}
      footerNote="Sent announcements can’t be changed. To correct something, send a short follow-up."
      actions={
        <>
          <WebButton variant="ghost" onClick={onClose}>Close</WebButton>
          <WebButton onClick={onFollowUp}>Send a follow-up</WebButton>
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-[8px]">
        <StatusTag tone="live" label="Sent" />
        {a.important && <StatusTag tone="cancelled" label="Important" />}
        <ChannelPills channels={channels} />
      </div>
      <p className="px-[14px] py-[12px] rounded-[12px] bg-[var(--color-bg-canvas)] font-inter text-[14px] leading-[20px] text-[var(--color-text-primary)] whitespace-pre-line">{a.message}</p>
      {a.link && (
        <a href={a.link} target="_blank" rel="noreferrer" className="flex items-center gap-[8px] font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-brand)] hover:underline break-all">
          <MaskIcon src="/icons/events/link.svg" size={16} className="shrink-0" />
          {a.link.replace(/^https?:\/\//, '')}
        </a>
      )}
      {channels.app && (
        <div className="flex gap-[12px]">
          <div className="flex-1 flex flex-col gap-[2px] px-[14px] py-[12px] rounded-[12px] bg-[var(--color-bg-canvas)]">
            <span className="font-urbanist font-bold text-[18px] leading-[24px] text-[var(--color-text-primary)]">
              {a.recipientCount != null ? a.recipientCount.toLocaleString('en-GB') : '—'}
            </span>
            <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{a.recipientCount != null ? 'reached a phone' : 'no push was recorded'}</span>
          </div>
          {a.readCount != null && a.readCount > 0 && (
            <div className="flex-1 flex flex-col gap-[2px] px-[14px] py-[12px] rounded-[12px] bg-[var(--color-bg-canvas)]">
              <span className="font-urbanist font-bold text-[18px] leading-[24px] text-[var(--color-text-primary)]">{a.readCount.toLocaleString('en-GB')}</span>
              <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">opened it in the app</span>
            </div>
          )}
        </div>
      )}
      {stillShowing && (
        <div className="flex flex-wrap items-center gap-[12px]">
          <p className="flex-1 min-w-[200px] font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">
            Still showing on {stillShowing}. Take it down when it’s out of date.
          </p>
          <WebButton variant="secondary" size="sm" onClick={onRemoveWebTv}>
            <MaskIcon src="/icons/ui/close.svg" size={14} />
            Remove from {[channels.website ? 'website' : null, channels.tv ? 'TV' : null].filter(Boolean).join(' & ')}
          </WebButton>
        </div>
      )}
      {at && <span className="sr-only">Sent {hhmm(parseLocal(at))}</span>}
    </WebModal>
  );
}
