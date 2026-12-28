import type { Announcement } from '@/types';
import IconButton from '@/components/ui/IconButton';
import StatusTag from '@/components/ui/StatusTag';
import ChannelPills, { channelsOf } from '@/components/events/ChannelPills';
import { ANNOUNCEMENT_TAG, sentLines } from '@/lib/announcement-format';

interface AnnouncementsTableProps {
  announcements: Announcement[];
  now: Date;
  onView: (a: Announcement) => void;
  onEdit: (a: Announcement) => void;
  onDelete: (a: Announcement) => void;
}

const th = 'h-[44px] px-[16px] text-left font-inter font-semibold text-[12px] leading-[16px] tracking-[0.4px] uppercase text-[var(--color-text-tertiary)] bg-[var(--color-bg-surface-subtle)] whitespace-nowrap';
const td = 'h-[64px] px-[16px] border-b border-[var(--color-border-default)] align-middle';

/** Announcements list (Figma 05.01). Sent ones are read-only, so they only get the eye. */
export default function AnnouncementsTable({ announcements, now, onView, onEdit, onDelete }: AnnouncementsTableProps) {
  return (
    <div className="relative w-full overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse">
        <thead>
          <tr>
            <th className={`${th} w-[40%]`}>Announcement</th>
            <th className={th}>Shows on</th>
            <th className={th}>Sent / scheduled</th>
            <th className={`${th} w-[1%]`}>Status</th>
            <th className={`${th} w-[1%]`}><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {announcements.map((a) => {
            const lines = sentLines(a, now);
            const tag = ANNOUNCEMENT_TAG[a.status];
            return (
              <tr key={a.id} className="bg-[var(--color-bg-surface)] hover:bg-[var(--color-bg-hover)] transition-colors">
                {/* max-w-0 keeps a long title or message from widening the table: it truncates to the 40% column instead. */}
                <td className={`${td} max-w-0`}>
                  <button type="button" onClick={() => onView(a)} className="flex flex-col gap-[2px] text-left w-full min-w-0">
                    <span className="flex items-center gap-[6px] min-w-0 max-w-full">
                      {a.important && <span className="shrink-0 size-[6px] rounded-full bg-[var(--color-text-danger)]" aria-label="Important" />}
                      <span className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)] truncate hover:underline">{a.title}</span>
                    </span>
                    <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)] truncate max-w-full">{a.message.split('\n')[0]}</span>
                  </button>
                </td>
                <td className={td}><ChannelPills compact channels={channelsOf(a)} /></td>
                <td className={td}>
                  <div className="flex flex-col gap-[2px]">
                    <span className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)] whitespace-nowrap">{lines.main}</span>
                    <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{lines.note}</span>
                  </div>
                </td>
                <td className={`${td} whitespace-nowrap`}><StatusTag tone={tag.tone} label={tag.label} /></td>
                <td className={td}>
                  <div className="flex items-center justify-end gap-[2px]">
                    <IconButton variant="plain" icon="/icons/line/eye.svg" label={`View ${a.title}`} onClick={() => onView(a)} />
                    {a.status !== 'sent' && (
                      <>
                        <IconButton variant="plain" icon="/icons/line/edit.svg" label={`Edit ${a.title}`} onClick={() => onEdit(a)} />
                        <IconButton variant="plain" tone="danger" icon="/icons/line/trash.svg" label={`Delete ${a.title}`} onClick={() => onDelete(a)} />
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
