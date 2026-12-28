'use client';

import { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { tabOf, type MyMasjidTab } from '@/components/my-masjid/MyMasjidTabs';
import MasjidDetailsTab from '@/components/my-masjid/MasjidDetailsTab';
import DonationsBankTab from '@/components/bank/DonationsBankTab';
import ChannelsTab from '@/components/channels/ChannelsTab';
import QuickSettingsTab from '@/components/quick-settings/QuickSettingsTab';

/** My Masjid: details, donations & bank, app, website & TV, and quick settings. */
function SettingsPageContent() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<MyMasjidTab>(() => tabOf(searchParams.get('tab')));

  if (activeTab === 'bank') return <DonationsBankTab onTab={setActiveTab} />;
  if (activeTab === 'channels') return <ChannelsTab onTab={setActiveTab} />;
  if (activeTab === 'quick') return <QuickSettingsTab onTab={setActiveTab} />;
  return <MasjidDetailsTab onTab={setActiveTab} />;
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<div />}>
      <SettingsPageContent />
    </Suspense>
  );
}
