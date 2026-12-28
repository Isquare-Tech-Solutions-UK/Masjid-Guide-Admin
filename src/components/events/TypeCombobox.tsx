'use client';

import PickOrAddField from '@/components/ui/PickOrAddField';
import { addEventType } from '@/lib/api/events';

export const MAX_TYPE_LENGTH = 20;
export const MAX_TYPES = 10;

interface TypeComboboxProps {
  value: string;
  onChange: (value: string) => void;
  types: string[];
  onTypesChange: (types: string[]) => void;
}

/** Pick-or-type event type (Figma 04.03). */
export default function TypeCombobox({ value, onChange, types, onTypesChange }: TypeComboboxProps) {
  return (
    <PickOrAddField
      label="Type"
      value={value}
      onChange={onChange}
      items={types}
      onItemsChange={onTypesChange}
      addItem={addEventType}
      noun="type"
      nounPlural="types"
      manageHint="Manage types in My Masjid → Event types"
      maxLength={MAX_TYPE_LENGTH}
      maxItems={MAX_TYPES}
    />
  );
}
