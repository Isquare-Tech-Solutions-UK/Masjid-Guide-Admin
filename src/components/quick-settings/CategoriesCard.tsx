'use client';

import { useState } from 'react';
import Switch from '@/components/ui/Switch';
import { PlusIcon } from '@/components/ui/Icons';
import SettingsCard from '@/components/tv-settings/SettingsCard';
import type { QuickCategory } from '@/types/quick-settings';
import NameEditor from './NameEditor';

interface CategoriesCardProps {
  categories: QuickCategory[];
  max: number;
  onToggle: (category: QuickCategory, on: boolean) => void;
  onRename: (category: QuickCategory, name: string) => Promise<void>;
  onAdd: (name: string) => Promise<void>;
}

const MAX_LENGTH = 40;

function usage(c: QuickCategory): string {
  return `${c.campaigns} ${c.campaigns === 1 ? 'campaign' : 'campaigns'} · ${c.on ? 'Visible in the app' : 'Hidden in the app'}`;
}

/** Campaign categories (Figma 10.01): a tile each with a switch, rename in place, and + Add category. */
export default function CategoriesCard({ categories, max, onToggle, onRename, onAdd }: CategoriesCardProps) {
  const [editing, setEditing] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const tile = 'flex flex-col justify-center gap-[8px] min-h-[88px] p-[16px] rounded-[16px]';

  return (
    <SettingsCard
      title="Campaign categories"
      subtitle={`Filters in the app’s Donate tab and on the website. Click a name to rename it, switch off any you don’t use, or add your own (up to ${max}).`}
    >
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-[12px]">
        {categories.map((c) => (
          <li key={c.name} className={`${tile} border border-[var(--color-border-default)] bg-[var(--color-bg-canvas)]`}>
            {editing === c.name ? (
              <NameEditor
                initial={c.name}
                label={`New name for ${c.name}`}
                maxLength={MAX_LENGTH}
                onCancel={() => setEditing(null)}
                onSave={async (name) => { await onRename(c, name); setEditing(null); }}
              />
            ) : (
              <>
                <div className="flex items-center gap-[12px]">
                  <button
                    type="button"
                    onClick={() => setEditing(c.name)}
                    aria-label={`Rename ${c.name}`}
                    className="flex-1 min-w-0 text-left font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)] hover:underline underline-offset-2"
                  >
                    {c.name}
                  </button>
                  <Switch checked={c.on} onChange={(v) => onToggle(c, v)} label={`Show ${c.name} in the app`} />
                </div>
                <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{usage(c)}</p>
              </>
            )}
          </li>
        ))}
        {categories.length < max && (
          <li className={`${tile} border border-dashed border-[var(--color-border-brand)]`}>
            {adding ? (
              <NameEditor
                label="New category"
                placeholder="e.g. Ramadan & Eid"
                saveLabel="Add"
                maxLength={MAX_LENGTH}
                onCancel={() => setAdding(false)}
                onSave={async (name) => { await onAdd(name); setAdding(false); }}
              />
            ) : (
              <button
                type="button"
                onClick={() => setAdding(true)}
                className="flex items-center justify-center gap-[6px] self-stretch py-[8px] font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-brand)]"
              >
                <PlusIcon size={16} />
                Add category
              </button>
            )}
          </li>
        )}
      </ul>
    </SettingsCard>
  );
}
