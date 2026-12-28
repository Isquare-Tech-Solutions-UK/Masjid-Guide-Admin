'use client';

import { useState } from 'react';
import WebModal from '@/components/ui/WebModal';
import WebButton from '@/components/ui/WebButton';

/** Switch off your website? (Figma 09.09). */
export default function SwitchOffModal({ summary, onClose, onConfirm }: { summary: string; onClose: () => void; onConfirm: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const confirm = async () => {
    setBusy(true);
    setError(undefined);
    try {
      await onConfirm();
    } catch {
      setError('The website couldn’t be switched off. Try again.');
      setBusy(false);
    }
  };

  return (
    <WebModal
      isOpen
      onClose={onClose}
      size="sm"
      title="Switch off your website?"
      subtitle="Visitors will see “Temporarily unavailable” until you switch it back on."
      actions={
        <>
          <WebButton variant="ghost" onClick={onClose}>Keep it on</WebButton>
          <WebButton variant="danger" onClick={confirm} isLoading={busy}>Switch off</WebButton>
        </>
      }
    >
      <div className="flex flex-col gap-[4px] p-[16px] rounded-[12px] bg-[var(--color-bg-canvas)] border border-[var(--color-border-default)]">
        <p className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">{summary}</p>
        <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">Your look, sections and address are kept. Switch it back on any time from this page.</p>
      </div>
      {error && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{error}</p>}
    </WebModal>
  );
}
