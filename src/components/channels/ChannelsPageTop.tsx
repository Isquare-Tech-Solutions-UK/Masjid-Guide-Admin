'use client';

import { useEffect, useState, type ReactNode } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import MyMasjidTabs, { type MyMasjidTab } from '@/components/my-masjid/MyMasjidTabs';
import { getChannels } from '@/lib/api/channels';
import { planOf, type Plan } from '@/lib/plans';
import ProductSubNav, { type ProductView } from './ProductSubNav';

interface ChannelsPageTopProps {
  view: ProductView;
  subtitle: ReactNode;
  onTab: (tab: MyMasjidTab) => void;
  onView: (view: ProductView) => void;
}

/** The page header, the My Masjid tabs and Overview / Application / Pages / Screens (Figma section 09). */
export default function ChannelsPageTop({ view, subtitle, onTab, onView }: ChannelsPageTopProps) {
  return (
    <>
      <PageHeader
        eyebrow={view === 'overview' ? 'Home  /  My Masjid' : 'Home  /  My Masjid  /  Application, Pages & Screens'}
        title="My Masjid"
        subtitle={subtitle}
      />
      <MyMasjidTabs active="channels" onChange={onTab} />
      <ProductSubNav active={view} onChange={onView} />
    </>
  );
}

/** The masjid's plan, for the Pages and Screens views (Free until it loads). */
export function usePlan(): Plan {
  const [plan, setPlan] = useState<Plan>('free');
  useEffect(() => {
    let live = true;
    getChannels().then((o) => { if (live) setPlan(planOf(o.plan)); }).catch(() => undefined);
    return () => { live = false; };
  }, []);
  return plan;
}
