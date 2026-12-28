'use client';

import { useState } from 'react';
import type { Announcement } from '@/types';
import WebModal from '@/components/ui/WebModal';
import WebButton from '@/components/ui/WebButton';
import EventSummary from '@/components/events/EventSummary';
import ChannelPills, { channelsOf } from '@/components/events/ChannelPills';
import { setAnnouncementWebsiteAndTv } from '@/lib/api/announcements';
import { messageOf } from '@/lib/api/errors';
import { whenLabel } from '@/lib/announcement-format';

interface RemoveWebTvModalProps {
  announcement: Announcement;
  onClose: () => void;
  /** After removing, with what was showing so Undo can put it back. */
  onDone: (removed: { showOnWebsite: boolean; showOnTv: boolean }) => void;
}

/** Take a sent announcement off the website and TV without unsending it (Figma 05.08). */
export default function RemoveWebTvModal({ announcement: a, onClose, onDone }: RemoveWebTvModalProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const channels = channelsOf(a);
  const at = a.sentAt ?? a.createdAt;

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await setAnnouncementWebsiteAndTv(a.id, { showOnWebsite: false, showOnTv: false });
      onDone({ showOnWebsite: channels.website, showOnTv: channels.tv });
    } catch (e) {
      setError(messageOf(e, 'Could not remove it. Try again.'));
      setBusy(false);
    }
  };

  return (
    <WebModal
      isOpen
      onClose={onClose}
      size="sm"
      title="Remove from website & TV?"
      subtitle="It stays in the app’s Updates. No new notification is sent."
      actions={
        <>
          <WebButton variant="ghost" onClick={onClose} disabled={busy}>Keep it showing</WebButton>
          <WebButton variant="danger" onClick={submit} isLoading={busy} disabled={busy}>Remove</WebButton>
        </>
      }
    >
      <EventSummary title={a.title} meta={at ? `Sent ${whenLabel(at)}` : 'Sent'} />
      <div className="flex items-center gap-[8px] font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">
        Showing on <ChannelPills channels={{ app: false, website: channels.website, tv: channels.tv }} />
      </div>
      {error && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{error}</p>}
    </WebModal>
  );
}
