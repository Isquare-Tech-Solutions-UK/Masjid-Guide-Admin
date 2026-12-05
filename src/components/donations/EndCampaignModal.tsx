'use client';

import { useState } from 'react';
import type { Campaign } from '@/types';
import WebModal from '@/components/ui/WebModal';
import WebButton from '@/components/ui/WebButton';
import Checkbox from '@/components/ui/Checkbox';
import EventSummary from '@/components/events/EventSummary';
import { endCampaign } from '@/lib/api/campaigns';
import { messageOf } from '@/lib/api/errors';
import { count, dateNote, money } from '@/lib/campaign-format';

interface EndCampaignModalProps {
  campaign: Campaign;
  onClose: () => void;
  onDone: (message: string, ended: Campaign) => void;
}

/** End a live campaign now, optionally thanking donors in the app (Figma 06.05). */
export default function EndCampaignModal({ campaign: c, onClose, onDone }: EndCampaignModalProps) {
  const raised = money(c.raisedAmount);
  const [thank, setThank] = useState(true);
  const [message, setMessage] = useState(`JazakAllahu khayran to everyone who gave. Your ${raised} brings us a step closer.`);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (thank && !message.trim()) {
      setError('Write a short thank-you, or untick it.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const ended = await endCampaign(c.id, thank ? message.trim() : undefined);
      onDone(`“${c.title}” has ended.`, ended);
    } catch (e) {
      setError(messageOf(e, 'Could not end the campaign. Try again.'));
      setBusy(false);
    }
  };

  return (
    <WebModal
      isOpen
      onClose={onClose}
      size="md"
      title="End this campaign now?"
      subtitle="It stops taking donations straight away and shows as “Ended” in the app. You can’t restart it."
      actions={
        <>
          <WebButton variant="ghost" onClick={onClose} disabled={busy}>Keep it running</WebButton>
          <WebButton variant="danger" onClick={submit} isLoading={busy} disabled={busy}>End campaign</WebButton>
        </>
      }
    >
      <EventSummary title={c.title} meta={`${raised} of ${money(c.goalAmount)} raised · ${count(c.donorCount)} donors · ${dateNote(c)}`} />
      <Checkbox checked={thank} onChange={setThank} label="Thank donors with a short message in the app" />
      {thank && (
        <div className="flex flex-col gap-[6px]">
          <label htmlFor="thank-you" className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-primary)]">Message to donors</label>
          <textarea
            id="thank-you"
            value={message}
            maxLength={500}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full min-h-[88px] px-[12px] py-[10px] rounded-[8px] bg-[var(--color-bg-surface)] outline-none font-inter text-[14px] leading-[20px] text-[var(--color-text-primary)] resize-y border border-[var(--color-border-default)] focus:border-[1.5px] focus:border-[var(--color-border-brand)]"
          />
          <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">Shown on the campaign in the app</p>
        </div>
      )}
      {error && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{error}</p>}
    </WebModal>
  );
}
