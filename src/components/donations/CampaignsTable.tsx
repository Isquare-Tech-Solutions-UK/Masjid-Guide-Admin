import type { Campaign } from '@/types';
import IconButton from '@/components/ui/IconButton';
import StatusTag from '@/components/ui/StatusTag';
import ChannelPills, { channelsOf } from '@/components/events/ChannelPills';
import RaisedBar from './RaisedBar';
import { CAMPAIGN_TAG, dateNote, dateRange, percentRaised, viewOf } from '@/lib/campaign-format';

interface CampaignsTableProps {
  campaigns: Campaign[];
  now: Date;
  onView: (c: Campaign) => void;
  onEdit: (c: Campaign) => void;
  /** Delete a draft, or end a live campaign. */
  onRemove: (c: Campaign) => void;
}

const th = 'h-[44px] px-[16px] text-left font-inter font-semibold text-[12px] leading-[16px] tracking-[0.4px] uppercase text-[var(--color-text-tertiary)] bg-[var(--color-bg-surface-subtle)] whitespace-nowrap';
const td = 'h-[64px] px-[16px] border-b border-[var(--color-border-default)] align-middle';

/** Campaign list (Figma 06.01). Finished campaigns can only be viewed. */
export default function CampaignsTable({ campaigns, now, onView, onEdit, onRemove }: CampaignsTableProps) {
  return (
    <div className="relative w-full overflow-x-auto">
      <table className="w-full min-w-[1040px] border-collapse">
        <thead>
          <tr>
            <th className={th}>Campaign</th>
            <th className={th}>Shows on</th>
            <th className={th}>Raised</th>
            <th className={th}>Dates</th>
            <th className={th}>Status</th>
            <th className={th}><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {campaigns.map((c) => {
            const view = viewOf(c);
            const tag = CAMPAIGN_TAG[view];
            const open = view === 'active' || view === 'draft';
            return (
              <tr key={c.id} className="bg-[var(--color-bg-surface)] hover:bg-[var(--color-bg-hover)] transition-colors">
                <td className={td}>
                  <button type="button" onClick={() => onView(c)} className="flex flex-col gap-[2px] text-left min-w-0 max-w-[280px]">
                    <span className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)] truncate hover:underline">{c.title}</span>
                    <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)] truncate">{c.category}</span>
                  </button>
                </td>
                <td className={td}><ChannelPills compact channels={channelsOf(c)} /></td>
                <td className={td}>
                  <RaisedBar raised={Number(c.raisedAmount ?? 0)} goal={Number(c.goalAmount)} percent={percentRaised(c)} />
                </td>
                <td className={td}>
                  <div className="flex flex-col gap-[2px]">
                    <span className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)] whitespace-nowrap">{dateRange(c)}</span>
                    <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{dateNote(c, now)}</span>
                  </div>
                </td>
                <td className={td}><StatusTag tone={tag.tone} label={tag.label} /></td>
                <td className={td}>
                  <div className="flex items-center justify-end gap-[2px]">
                    <IconButton variant="plain" icon="/icons/line/eye.svg" label={`View ${c.title}`} onClick={() => onView(c)} />
                    {open && (
                      <>
                        <IconButton variant="plain" icon="/icons/line/edit.svg" label={`Edit ${c.title}`} onClick={() => onEdit(c)} />
                        <IconButton
                          variant="plain"
                          tone="danger"
                          icon="/icons/line/trash.svg"
                          label={view === 'draft' ? `Delete ${c.title}` : `End ${c.title}`}
                          onClick={() => onRemove(c)}
                        />
                      </>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
