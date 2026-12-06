'use client';

import { useState } from 'react';
import { EditIcon, PlusIcon } from '@/components/ui/Icons';
import SettingsCard from '@/components/tv-settings/SettingsCard';
import type { QuickEventType } from '@/types/quick-settings';
import NameEditor from './NameEditor';

interface EventTypesCardProps {
  types: QuickEventType[];
  max: number;
  onToggle: (type: QuickEventType) => void;
  onRename: (type: QuickEventType, name: string) => Promise<void>;
  onAdd: (name: string) => Promise<void>;
}

const MAX_LENGTH = 20;

/** Event types (Figma 10.01): chips that switch on and off, rename in place, and + Add. */
export default function EventTypesCard({ types, max, onToggle, onRename, onAdd }: EventTypesCardProps) {
  const [editing, setEditing] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const full = types.length >= max;

  return (
    <SettingsCard
      title="Event types"
      subtitle={`Labels your events in the app and on the website, and lets people filter them. Tick the ones you use, click a name to rename it, or add your own (up to ${max}).`}
    >
      <ul className="flex flex-wrap items-center gap-[8px]">
        {types.map((t) => (
          <li key={t.name} className={editing === t.name ? 'basis-full' : undefined}>
            {editing === t.name ? (
              <NameEditor
                initial={t.name}
                label={`New name for ${t.name}`}
                maxLength={MAX_LENGTH}
                onCancel={() => setEditing(null)}
                onSave={async (name) => { await onRename(t, name); setEditing(null); }}
              />
            ) : (
              <span className={`group inline-flex items-center rounded-full border transition-colors ${t.on ? 'bg-[var(--color-bg-brand)] border-[var(--color-bg-brand)] text-[var(--color-text-on-brand)]' : 'bg-[var(--color-bg-surface)] border-[var(--color-border-default)] text-[var(--color-text-secondary)]'}`}>
                <button
                  type="button"
                  aria-pressed={t.on}
                  onClick={() => onToggle(t)}
                  title={t.upcomingEvents > 0 ? `${t.upcomingEvents} upcoming ${t.upcomingEvents === 1 ? 'event' : 'events'}` : undefined}
                  className="pl-[16px] pr-[6px] py-[6px] font-inter font-medium text-[14px] leading-[20px]"
                >
                  {t.name}
                </button>
                <button
                  type="button"
                  aria-label={`Rename ${t.name}`}
                  onClick={() => setEditing(t.name)}
                  className="mr-[6px] size-[24px] rounded-full flex items-center justify-center opacity-60 group-hover:opacity-100 focus-visible:opacity-100 hover:bg-black/10"
                >
                  <EditIcon size={14} />
                </button>
              </span>
            )}
          </li>
        ))}
        {!full && (
          <li className={adding ? 'basis-full' : undefined}>
            {adding ? (
              <NameEditor
                label="New event type"
                placeholder="e.g. Janazah"
                saveLabel="Add"
                maxLength={MAX_LENGTH}
                onCancel={() => setAdding(false)}
                onSave={async (name) => { await onAdd(name); setAdding(false); }}
              />
            ) : (
              <button
                type="button"
                onClick={() => setAdding(true)}
                className="inline-flex items-center gap-[6px] px-[16px] py-[6px] rounded-full border border-dashed border-[var(--color-border-brand)] font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-brand)] hover:bg-[var(--color-bg-brand-subtle)]"
              >
                <PlusIcon size={16} />
                Add
              </button>
            )}
          </li>
        )}
      </ul>
      {full && <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">That’s the most you can have. Rename one you don’t use instead.</p>}
    </SettingsCard>
  );
}
