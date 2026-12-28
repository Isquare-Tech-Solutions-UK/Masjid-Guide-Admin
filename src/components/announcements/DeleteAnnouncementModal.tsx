'use client';

import { useState } from 'react';
import type { Announcement } from '@/types';
import WebModal from '@/components/ui/WebModal';
import WebButton from '@/components/ui/WebButton';
import StatusTag from '@/components/ui/StatusTag';
import EventSummary from '@/components/events/EventSummary';
import { deleteAnnouncement } from '@/lib/api/announcements';
import { messageOf } from '@/lib/api/errors';
import { ANNOUNCEMENT_TAG, sentLines } from '@/lib/announcement-format';

interface DeleteAnnouncementModalProps {
  announcement: Announcement;
  onClose: () => void;
  onDone: (message: string) => void;
}

/** Delete a draft or a scheduled announcement. It was never sent, so no one is told. */
export default function DeleteAnnouncementModal({ announcement: a, onClose, onDone }: DeleteAnnouncementModalProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lines = sentLines(a);
  const tag = ANNOUNCEMENT_TAG[a.status];

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await deleteAnnouncement(a.id);
      onDone(`“${a.title}” deleted.`);
    } catch (e) {
      setError(messageOf(e, 'Could not delete it. Try again.'));
      setBusy(false);
    }
  };

  return (
    <WebModal
      isOpen
      onClose={onClose}
      size="sm"
      title={a.status === 'scheduled' ? 'Delete this scheduled announcement?' : 'Delete this draft?'}
      subtitle="It hasn’t gone out, so no one will be told."
      actions={
        <>
          <WebButton variant="ghost" onClick={onClose} disabled={busy}>Keep it</WebButton>
          <WebButton variant="danger" onClick={submit} isLoading={busy} disabled={busy}>Delete</WebButton>
        </>
      }
    >
      <EventSummary title={a.title} meta={`${lines.main} · ${lines.note}`} badge={<StatusTag tone={tag.tone} label={tag.label} />} />
      <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">This can’t be undone.</p>
      {error && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{error}</p>}
    </WebModal>
  );
}
