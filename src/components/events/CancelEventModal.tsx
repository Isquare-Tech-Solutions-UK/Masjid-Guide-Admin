'use client';

import { useState } from 'react';
import type { Event } from '@/types';
import WebModal from '@/components/ui/WebModal';
import WebButton from '@/components/ui/WebButton';
import WebField from '@/components/ui/WebField';
import Checkbox from '@/components/ui/Checkbox';
import EventSummary from './EventSummary';
import { channelsOf } from './ChannelPills';
import { cancelEvent } from '@/lib/api/events';
import { ApiError } from '@/lib/api/client';
import { mediumDateTime } from '@/lib/event-format';

interface CancelEventModalProps {
  event: Event;
  onClose: () => void;
  onDone: (message: string) => void;
}

/** Cancel a published event (Figma 04.07). It stays in the app marked cancelled. */
export default function CancelEventModal({ event, onClose, onDone }: CancelEventModalProps) {
  const inApp = channelsOf(event).app;
  const [notify, setNotify] = useState(inApp);
  const [reason, setReason] = useState('');
  const [andFollowing, setAndFollowing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await cancelEvent(event.id, { reason: reason.trim() || undefined, notifyMembers: notify, andFollowing });
      onDone(`“${event.title}” is cancelled${notify ? ' and people are told' : ''}.`);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not cancel the event. Try again.');
      setBusy(false);
    }
  };

  return (
    <WebModal
      isOpen
      onClose={onClose}
      size="sm"
      title="Cancel this event?"
      subtitle="It will show as cancelled in the app. You can’t undo this."
      actions={
        <>
          <WebButton variant="ghost" onClick={onClose} disabled={busy}>Keep event</WebButton>
          <WebButton variant="danger" onClick={submit} isLoading={busy} disabled={busy}>Cancel event</WebButton>
        </>
      }
    >
      <EventSummary title={event.title} meta={[mediumDateTime(event), event.venue].filter(Boolean).join(' · ')} />
      {inApp && <Checkbox checked={notify} onChange={setNotify} label="Notify everyone with the app" />}
      {event.repeat && <Checkbox checked={andFollowing} onChange={setAndFollowing} label="Also cancel every later date" hint="and stop the repeat" />}
      <WebField
        label="Reason (shown to people)"
        value={reason}
        maxLength={500}
        placeholder="e.g. Our speaker is unwell — we’ll share a new date soon."
        onChange={(e) => setReason(e.target.value)}
        helper="Optional, but it helps people understand"
      />
      {error && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{error}</p>}
    </WebModal>
  );
}
