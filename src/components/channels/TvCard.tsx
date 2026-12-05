import WebButton from '@/components/ui/WebButton';
import type { TvScreen } from '@/types/channels';
import { TV_ADDRESS, screenLine, screensBadge, themeName } from '@/lib/channels';
import ChannelCard from './ChannelCard';

/** The Masjid TV card: how to connect the first screen (09.01), or each screen online or offline (09.02). */
export default function TvCard({ theme, screens, onManage, onConnect }: { theme: string; screens: TvScreen[]; onManage: () => void; onConnect: () => void }) {
  if (screens.length === 0) {
    return (
      <ChannelCard
        icon="/icons/access/monitor-mobile.svg"
        title="Masjid TV"
        badge={{ label: screensBadge(0), tone: 'neutral' }}
        summary="Put today’s prayer times and the Jama’ah countdown on any screen in the masjid."
        lines={[
          { text: `On the TV, open ${TV_ADDRESS}` },
          { text: 'Type the 6-digit code it shows into Connect a screen' },
          { text: 'It counts down to each Jama’ah and shows announcements you mark “Show on TV”' },
        ]}
        actions={<WebButton size="sm" onClick={onConnect}>Connect a screen</WebButton>}
      />
    );
  }
  return (
    <ChannelCard
      icon="/icons/access/monitor-mobile.svg"
      title="Masjid TV"
      badge={{ label: screensBadge(screens.length), tone: 'brand' }}
      summary="Today’s prayer times and the Jama’ah countdown on screens in the masjid."
      lines={[
        ...screens.map((s) => ({ text: screenLine(s), warning: !s.online })),
        { text: `${themeName(theme)} colours · shows announcements, events and the campaign QR` },
      ]}
      actions={
        <>
          <WebButton variant="secondary" size="sm" onClick={onManage}>Manage screens</WebButton>
          <WebButton variant="ghost" size="sm" onClick={onConnect}>Connect a screen</WebButton>
        </>
      }
    />
  );
}
