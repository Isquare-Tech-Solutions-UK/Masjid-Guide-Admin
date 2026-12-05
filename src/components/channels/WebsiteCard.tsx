import WebButton, { WebLinkButton } from '@/components/ui/WebButton';
import type { ChannelsWebsite } from '@/types/channels';
import { websitePublished, websiteSummary } from '@/lib/channels';
import { sectionsSummary } from '@/lib/website';
import ChannelCard from './ChannelCard';

/** The Website card: off with what switching on gives (09.01), or live with its address and last publish (09.02). */
export default function WebsiteCard({ website, onManage }: { website: ChannelsWebsite; onManage: () => void }) {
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
        actions={<WebButton size="sm" onClick={onManage}>Set up website</WebButton>}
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
        { text: `${sectionsSummary(website.sections)} showing · change them any time` },
        { text: 'Updates by itself from everything you publish here' },
        ...(published ? [{ text: published }] : []),
      ]}
      actions={
        <>
          <WebButton variant="secondary" size="sm" onClick={onManage}>Manage website</WebButton>
          <WebLinkButton href={`https://${website.address}`} external variant="ghost" size="sm">Open website ↗</WebLinkButton>
        </>
      }
    />
  );
}
