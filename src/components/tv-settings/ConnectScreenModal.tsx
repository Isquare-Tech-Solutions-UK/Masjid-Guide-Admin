'use client';

import { useId, useState } from 'react';
import WebModal from '@/components/ui/WebModal';
import WebButton from '@/components/ui/WebButton';
import WebField from '@/components/ui/WebField';
import { pairTvApi } from '@/lib/api/tv';
import { fieldError, messageOf, withRequestRef } from '@/lib/api/errors';
import { TV_ADDRESS } from '@/lib/channels';
import CodeBoxes from './CodeBoxes';

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-[12px]">
      <span className="size-[24px] shrink-0 rounded-full bg-[var(--color-bg-brand)] text-white font-urbanist font-semibold text-[12px] leading-[16px] flex items-center justify-center">{n}</span>
      <span className="font-inter text-[14px] leading-[20px] text-[var(--color-text-primary)]">{children}</span>
    </li>
  );
}

/**
 * Connect a screen (Figma 09.17): name it, open Masjid TV on the TV, and type
 * the 6-character code the TV shows. The TV connects by itself once it's sent.
 */
export default function ConnectScreenModal({ suggestedName, onClose, onConnected }: {
  suggestedName: string; onClose: () => void; onConnected: (name: string) => void;
}) {
  const codeLabel = useId();
  const [name, setName] = useState(suggestedName);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  const connect = async () => {
    if (code.length !== 6) { setError('Type all 6 characters the TV shows'); return; }
    setBusy(true);
    setError(undefined);
    try {
      await pairTvApi(code, name.trim() || undefined);
      onConnected(name.trim() || 'The screen');
    } catch (err) {
      setError(fieldError(err, 'code') ?? fieldError(err, 'name') ?? withRequestRef(messageOf(err, 'The screen couldn’t be connected. Try again.'), err));
      setBusy(false);
    }
  };

  return (
    <WebModal
      isOpen
      onClose={onClose}
      title="Connect a screen"
      subtitle="About 2 minutes. Have the TV remote ready."
      footerNote="Works with smart TVs, Fire TV Stick and Chromecast with Google TV."
      actions={
        <>
          <WebButton variant="ghost" onClick={onClose}>Cancel</WebButton>
          <WebButton onClick={connect} isLoading={busy} disabled={code.length !== 6}>Connect</WebButton>
        </>
      }
    >
      <ol className="flex flex-col gap-[12px]">
        <Step n={1}>Give the screen a name so you know which one it is.</Step>
        <Step n={2}>On the TV, open the Masjid TV app (or go to {TV_ADDRESS}).</Step>
        <Step n={3}>Type the code the TV shows below. It connects by itself.</Step>
      </ol>
      <WebField label="Screen name" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} helper="e.g. Main hall, Sisters’ hall, Entrance" />
      <div className="flex flex-col gap-[8px]">
        <p id={codeLabel} className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-primary)]">The code on the TV</p>
        <CodeBoxes value={code} onChange={(v) => { setCode(v); setError(undefined); }} labelId={codeLabel} invalid={!!error} />
        {error
          ? <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{error}</p>
          : <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">Letters and numbers. A new code shows on the TV every 10 minutes.</p>}
      </div>
    </WebModal>
  );
}
