'use client';

import { useRouter } from 'next/navigation';
import Tabs from '@/components/ui/Tabs';

export type MyMasjidTab = 'masjid' | 'bank' | 'channels' | 'quick';

const TABS: { key: MyMasjidTab; label: string }[] = [
  { key: 'masjid', label: 'Masjid details' },
  { key: 'bank', label: 'Donations & bank' },
  { key: 'channels', label: 'Application, Pages & Screens' },
  { key: 'quick', label: 'Quick settings' },
];

/** The My Masjid tabs; each one has its own address (?tab=…) so it can be linked to. */
export default function MyMasjidTabs({ active, onChange }: { active: MyMasjidTab; onChange?: (tab: MyMasjidTab) => void }) {
  const router = useRouter();
  return (
    <Tabs
      tabs={TABS}
      active={active}
      onChange={(tab) => {
        onChange?.(tab);
        router.replace(tab === 'masjid' ? '/settings' : `/settings?tab=${tab}`, { scroll: false });
      }}
    />
  );
}

export function tabOf(value: string | null): MyMasjidTab {
  return value === 'bank' || value === 'channels' || value === 'quick' ? value : 'masjid';
}
