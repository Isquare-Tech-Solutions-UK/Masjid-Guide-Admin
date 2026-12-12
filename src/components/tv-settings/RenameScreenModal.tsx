'use client';
import { parseServerTime } from '@/lib/masjid-time';

import { useState } from 'react';
import WebModal from '@/components/ui/WebModal';
import WebButton from '@/components/ui/WebButton';
import WebField from '@/components/ui/WebField';
import { removeScreen, updateScreen } from '@/lib/api/tv';
import { fieldError, messageOf, withRequestRef } from '@/lib/api/errors';
import { screenStatus, TV_LAYOUTS } from '@/lib/channels';
import type { TvLayout, TvOverview, TvScreen } from '@/types/channels';

/** Edit screen (Figma 09.21): its name and layout, with Remove screen; removing asks once more. */
export default function RenameScreenModal({ screen, onClose, onSaved }: {
  screen: TvScreen; onClose: () => void; onSaved: (next: TvOverview, toast: string) => void;
}) {
  const [name, setName] = useState(screen.name);
  const currentLayout: TvLayout = screen.layout ?? 'classic';
  const [layout, setLayout] = useState<TvLayout>(currentLayout);
  const changed = name.trim() !== screen.name || layout !== currentLayout;
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const connected = parseServerTime(screen.pairedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  const save = async () => {
    if (!name.trim()) { setError('Give the screen a name'); return; }
    setBusy(true);
    setError(undefined);
    try {
      const renamed = name.trim() !== screen.name;
      const next = await updateScreen(screen.id, {
        ...(renamed ? { name: name.trim() } : {}),
        ...(layout !== currentLayout ? { layout } : {}),
      });
      onSaved(next, renamed ? `Screen renamed to ${name.trim()}` : `${screen.name} updated`);
    } catch (err) {
      setError(fieldError(err, 'name') ?? withRequestRef(messageOf(err, 'The changes couldn’t be saved. Try again.'), err));
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      onSaved(await removeScreen(screen.id), `${screen.name} disconnected`);
    } catch (err) {
      setError(withRequestRef(messageOf(err, 'The screen couldn’t be removed. Try again.'), err));
      setConfirmRemove(false);
      setBusy(false);
    }
  };

  if (confirmRemove) {
    return (
      <WebModal
        isOpen
        onClose={() => setConfirmRemove(false)}
        size="sm"
        title={`Remove ${screen.name}?`}
        subtitle="The TV stops showing your masjid within a minute and shows a new code. You can connect it again any time."
        actions={
          <>
            <WebButton variant="ghost" onClick={() => setConfirmRemove(false)}>Keep it</WebButton>
            <WebButton variant="danger" onClick={remove} isLoading={busy}>Remove screen</WebButton>
          </>
        }
      >
        <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">Nothing else changes: your other screens, the app and the website carry on as they are.</p>
      </WebModal>
    );
  }

  return (
    <WebModal
      isOpen
      onClose={onClose}
      size="sm"
      title="Edit screen"
      subtitle="The TV picks up changes within 10 seconds."
      footerNote={<WebButton variant="danger" onClick={() => setConfirmRemove(true)}>Remove screen</WebButton>}
      actions={
        <>
          <WebButton variant="ghost" onClick={onClose}>Cancel</WebButton>
          <WebButton onClick={save} isLoading={busy} disabled={!changed}>Save</WebButton>
        </>
      }
    >
      <div className="flex flex-col gap-[4px] p-[16px] rounded-[12px] bg-[var(--color-bg-canvas)] border border-[var(--color-border-default)]">
        <p className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">{screen.name}</p>
        <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{screenStatus(screen).split(' — ')[0]} · connected {connected}</p>
      </div>
      <WebField label="Screen name" value={name} maxLength={40} onChange={(e) => { setName(e.target.value); setError(undefined); }}
        helper="For example: Main hall, Sisters’ hall, Entrance." error={error} autoFocus
        onKeyDown={(e) => { if (e.key === 'Enter') void save(); }} />
      <fieldset className="flex flex-col gap-[8px]">
        <legend className="mb-[8px] font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">Layout</legend>
        {TV_LAYOUTS.map((option) => {
          const selected = layout === option.id;
          return (
            <label key={option.id} className={`flex items-start gap-[12px] p-[12px] rounded-[12px] border cursor-pointer ${selected ? 'border-[var(--color-border-brand)] bg-[var(--color-bg-brand-subtle)]' : 'border-[var(--color-border-default)]'}`}>
              <input type="radio" name="layout" value={option.id} checked={selected} onChange={() => setLayout(option.id)}
                className="mt-[2px] accent-[var(--color-text-brand)]" />
              <span className="flex flex-col gap-[2px]">
                <span className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">{option.label}</span>
                <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{option.description}</span>
              </span>
            </label>
          );
        })}
      </fieldset>
    </WebModal>
  );
}
