'use client';

import { useState } from 'react';
import type { Event } from '@/types';
import WebModal from '@/components/ui/WebModal';
import WebButton from '@/components/ui/WebButton';
import StatusTag from '@/components/ui/StatusTag';
import Checkbox from '@/components/ui/Checkbox';
import EventSummary from './EventSummary';
import { deleteEvent } from '@/lib/api/events';
import { ApiError } from '@/lib/api/client';
import { dateTimeLabel, dayMonth, parseLocal } from '@/lib/event-format';

interface DeleteDraftModalProps {
  event: Event;
  onClose: () => void;
  onDone: (message: string) => void;
}

/** Delete an event that was never published (Figma 04.08). No one is told. */
export default function DeleteDraftModal({ event, onClose, onDone }: DeleteDraftModalProps) {
  const [andFollowing, setAndFollowing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const year = parseLocal(event.date).getFullYear();
  const meta = [
    dateTimeLabel(event.date).replace(' · ', ` ${year} · `),
    event.venue,
    event.updatedAt ? `Last edited ${dayMonth(event.updatedAt)}` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await deleteEvent(event.id, andFollowing);
      onDone(`Draft “${event.title}” deleted.`);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not delete the draft. Try again.');
      setBusy(false);
    }
  };

  return (
    <WebModal
      isOpen
      onClose={onClose}
      size="sm"
      title="Delete this draft?"
      subtitle="It was never shown to people, so no one will be told."
      actions={
        <>
          <WebButton variant="ghost" onClick={onClose} disabled={busy}>Keep draft</WebButton>
          <WebButton variant="danger" onClick={submit} isLoading={busy} disabled={busy}>Delete draft</WebButton>
        </>
      }
    >
      <EventSummary title={event.title} meta={meta} badge={<StatusTag tone="draft" label="Draft" />} />
      {event.repeat && <Checkbox checked={andFollowing} onChange={setAndFollowing} label="Also delete every later date" />}
      <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">This can’t be undone.</p>
      {error && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{error}</p>}
    </WebModal>
  );
}
