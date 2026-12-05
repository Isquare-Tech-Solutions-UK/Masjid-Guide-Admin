'use client';

import { useState } from 'react';
import WebModal from '@/components/ui/WebModal';
import WebButton from '@/components/ui/WebButton';
import { sameSections } from '@/lib/website';
import type { WebsiteSections } from '@/types/channels';
import SectionSwitches from './SectionSwitches';

/** What shows on the website, from the live page's Manage card. */
export default function SectionsModal({ current, onClose, onSave }: { current: WebsiteSections; onClose: () => void; onSave: (s: WebsiteSections) => Promise<void> }) {
  const [sections, setSections] = useState(current);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const save = async () => {
    setBusy(true);
    setError(undefined);
    try {
      await onSave(sections);
    } catch {
      setError('That change couldn’t be saved. Try again.');
      setBusy(false);
    }
  };

  return (
    <WebModal
      isOpen
      onClose={onClose}
      size="md"
      title="What shows"
      subtitle="Untick anything you don’t want public. Everything you publish here keeps updating by itself."
      footerNote="Visitors see the change straight away."
      actions={
        <>
          <WebButton variant="ghost" onClick={onClose}>Cancel</WebButton>
          <WebButton onClick={save} isLoading={busy} disabled={sameSections(sections, current)}>Save</WebButton>
        </>
      }
    >
      <SectionSwitches sections={sections} onChange={setSections} />
      {error && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{error}</p>}
    </WebModal>
  );
}
