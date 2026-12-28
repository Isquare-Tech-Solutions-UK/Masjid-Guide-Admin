'use client';

import { useState } from 'react';
import type { Campaign } from '@/types';
import WebModal from '@/components/ui/WebModal';
import WebButton from '@/components/ui/WebButton';
import StatusTag from '@/components/ui/StatusTag';
import EventSummary from '@/components/events/EventSummary';
import { deleteCampaign } from '@/lib/api/campaigns';
import { messageOf } from '@/lib/api/errors';
import { dateRange, money } from '@/lib/campaign-format';

interface DeleteCampaignModalProps {
  campaign: Campaign;
  onClose: () => void;
  onDone: (message: string) => void;
}

/** Delete a draft campaign. It was never live, so no one gave to it. */
export default function DeleteCampaignModal({ campaign: c, onClose, onDone }: DeleteCampaignModalProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await deleteCampaign(c.id);
      onDone(`“${c.title}” deleted.`);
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
      title="Delete this draft?"
      subtitle="It was never live, so no one has given to it."
      actions={
        <>
          <WebButton variant="ghost" onClick={onClose} disabled={busy}>Keep it</WebButton>
          <WebButton variant="danger" onClick={submit} isLoading={busy} disabled={busy}>Delete</WebButton>
        </>
      }
    >
      <EventSummary title={c.title} meta={`Goal ${money(c.goalAmount)} · ${dateRange(c)}`} badge={<StatusTag tone="draft" label="Draft" />} />
      <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">This can’t be undone.</p>
      {error && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{error}</p>}
    </WebModal>
  );
}
