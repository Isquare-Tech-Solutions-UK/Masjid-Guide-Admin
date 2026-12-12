'use client';

import Modal from '@/components/ui/Modal';
import WebButton from '@/components/ui/WebButton';

interface SkipSetupModalProps {
  isOpen: boolean;
  skipping: boolean;
  error?: string;
  onKeepGoing: () => void;
  onSkip: () => void;
}

/** 13.08 · Skip set-up for now? Nothing our team set up changes; the rest waits on the Home checklist. */
export default function SkipSetupModal({ isOpen, skipping, error, onKeepGoing, onSkip }: SkipSetupModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onKeepGoing} className="max-w-[480px] !rounded-[16px] shadow-[0px_12px_32px_-4px_rgba(0,0,0,0.18)]">
      <div className="flex flex-col gap-[20px] p-[28px]">
        <h2 className="font-urbanist font-bold text-[22px] leading-[28px] tracking-[-0.25px] text-[var(--color-text-primary)]">Skip set-up for now?</h2>
        <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">
          Your app, website and TV keep working with what our team set up. You can finish these steps any time from the checklist on Home.
        </p>
        {error && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{error}</p>}
        <div className="flex flex-wrap justify-end gap-[8px]">
          <WebButton variant="secondary" onClick={onKeepGoing} disabled={skipping}>Keep going</WebButton>
          <WebButton onClick={onSkip} isLoading={skipping}>Skip for now</WebButton>
        </div>
      </div>
    </Modal>
  );
}
