'use client';

import { useId, useState } from 'react';
import WebModal from '@/components/ui/WebModal';
import WebButton from '@/components/ui/WebButton';
import SelectField from '@/components/ui/SelectField';
import Checkbox from '@/components/ui/Checkbox';
import { startEmergency } from '@/lib/api/tv';
import { fieldError, messageOf, withRequestRef } from '@/lib/api/errors';
import type { TvOverview } from '@/types/channels';

const MAX = 120;
const DURATIONS = [
  { value: '', label: 'Until I stop it' },
  { value: '15', label: '15 minutes' },
  { value: '30', label: '30 minutes' },
  { value: '60', label: '1 hour' },
  { value: '120', label: '2 hours' },
  { value: '240', label: '4 hours' },
] as const;

/** Show an emergency message (Figma 09.22): on every screen straight away, over everything else. */
export default function EmergencyModal({ screenCount, onClose, onShown }: {
  screenCount: number; onClose: () => void; onShown: (next: TvOverview) => void;
}) {
  const id = useId();
  const [message, setMessage] = useState('');
  const [minutes, setMinutes] = useState('');
  const [notifyApp, setNotifyApp] = useState(false);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  const show = async () => {
    if (!message.trim()) { setError('Write the message'); return; }
    setBusy(true);
    setError(undefined);
    try {
      onShown(await startEmergency(message.trim(), minutes ? Number(minutes) : null, notifyApp));
    } catch (err) {
      setError(fieldError(err, 'message') ?? fieldError(err, 'minutes') ?? withRequestRef(messageOf(err, 'The message couldn’t be shown. Try again.'), err));
      setBusy(false);
    }
  };

  return (
    <WebModal
      isOpen
      onClose={onClose}
      title="Show an emergency message"
      subtitle="It appears on every screen straight away, over everything else."
      footerNote={screenCount === 1 ? 'Goes to 1 screen' : `Goes to ${screenCount} screens`}
      actions={
        <>
          <WebButton variant="ghost" onClick={onClose}>Cancel</WebButton>
          <WebButton variant="danger" onClick={show} isLoading={busy}>Show on all screens</WebButton>
        </>
      }
    >
      <div className="flex flex-col gap-[6px]">
        <label htmlFor={id} className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-primary)]">Message</label>
        <textarea
          id={id}
          rows={3}
          value={message}
          maxLength={MAX}
          autoFocus
          placeholder="Fire alarm — please leave the building calmly by the nearest exit."
          onChange={(e) => { setMessage(e.target.value); setError(undefined); }}
          aria-invalid={error ? true : undefined}
          className={`w-full min-h-[72px] px-[12px] py-[10px] rounded-[8px] bg-[var(--color-bg-surface)] font-inter text-[14px] leading-[20px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)] outline-none resize-y focus:border-[1.5px] ${error ? 'border border-[var(--color-border-danger)]' : 'border border-[var(--color-border-default)] focus:border-[var(--color-border-brand)]'}`}
        />
        <p className={`font-inter text-[12px] leading-[16px] ${error ? 'text-[var(--color-text-danger)]' : 'text-[var(--color-text-tertiary)]'}`}>
          {error ?? `Up to ${MAX} characters (${MAX - message.length} left). Shown in large white text on red.`}
        </p>
      </div>
      <SelectField label="Show for" value={minutes} onChange={setMinutes} options={DURATIONS} />
      <Checkbox checked={notifyApp} onChange={setNotifyApp} label="Also send it to everyone with the app" />
    </WebModal>
  );
}
