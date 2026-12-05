import { WebLinkButton } from '@/components/ui/WebButton';
import type { ChannelsWebsite } from '@/types/channels';
import { websitePublished, websiteSummary } from '@/lib/channels';
import ChannelCard from './ChannelCard';

/** The Website card: off with what switching on gives (09.01), or live with its address and last publish (09.02). */
export default function WebsiteCard({ website }: { website: ChannelsWebsite }) {
  if (!website.enabled) {
    return (
      <ChannelCard
        icon="/icons/access/global.svg"
        title="Website"
        badge={{ label: 'Off', tone: 'neutral' }}
        summary="Ready to switch on — it uses everything you already publish here."
        lines={[
          { text: `Your address: ${website.address}` },
          { text: 'Pick a look from 10 themes and choose what shows' },
          { text: 'Switch it on when you’re happy — you can change anything later' },
        ]}
        actions={null}
      />
    );
  }
  const published = websitePublished(website);
  return (
    <ChannelCard
      icon="/icons/access/global.svg"
      title="Website"
      badge={{ label: 'Live', tone: 'brand' }}
      summary={websiteSummary(website)}
      lines={[
        { text: 'Shows prayer times, events, announcements, donations and contact' },
        { text: 'Updates by itself from everything you publish here' },
        ...(published ? [{ text: published }] : []),
      ]}
      actions={
        <WebLinkButton href={`https://${website.address}`} external variant="ghost" size="sm">Open website ↗</WebLinkButton>
      }
    />
  );
}
