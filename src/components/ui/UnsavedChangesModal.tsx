'use client';

import WebModal from './WebModal';
import WebButton from './WebButton';

export interface UnsavedChange {
  label: string;
  from?: string;
  to?: string;
}

interface UnsavedChangesModalProps {
  isOpen: boolean;
  changes: UnsavedChange[];
  saving?: boolean;
  onKeepEditing: () => void;
  onLeave: () => void;
  onSaveAndLeave: () => void;
}

function short(text: string): string {
  const t = text.trim();
  if (!t) return 'empty';
  return t.length > 60 ? `${t.slice(0, 57)}…` : t;
}

/** "Leave without saving?" (Figma 12.09): shown when leaving any changed form. */
export default function UnsavedChangesModal({ isOpen, changes, saving, onKeepEditing, onLeave, onSaveAndLeave }: UnsavedChangesModalProps) {
  return (
    <WebModal
      isOpen={isOpen}
      onClose={onKeepEditing}
      size="sm"
      title="Leave without saving?"
      subtitle="You’ve changed this page but haven’t saved it."
      actions={
        <>
          <WebButton variant="ghost" onClick={onKeepEditing}>Keep editing</WebButton>
          <WebButton variant="secondary" onClick={onLeave}>Leave without saving</WebButton>
          <WebButton onClick={onSaveAndLeave} isLoading={saving}>Save and leave</WebButton>
        </>
      }
    >
      {changes.length > 0 && (
        <ul className="flex flex-col gap-[8px]">
          {changes.map((c) => (
            <li key={c.label} className="flex flex-col gap-[2px] p-[12px] rounded-[12px] bg-[var(--color-bg-surface-subtle)]">
              <span className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-primary)]">{c.label}</span>
              <span className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)] break-words">
                {c.from !== undefined && c.to !== undefined ? (
                  <>
                    <span className="line-through">{short(c.from)}</span> → <span className="text-[var(--color-text-primary)]">{short(c.to)}</span>
                  </>
                ) : (
                  'Changed'
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </WebModal>
  );
}
