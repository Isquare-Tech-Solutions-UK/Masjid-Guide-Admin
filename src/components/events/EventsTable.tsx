import type { Event } from '@/types';
import IconButton from '@/components/ui/IconButton';
import StatusTag from '@/components/ui/StatusTag';
import ChannelPills, { channelsOf } from './ChannelPills';
import { STATUS_TAG, dateTimeLabel, effectiveStatus, whenNote } from '@/lib/event-format';

interface EventsTableProps {
  events: Event[];
  now: Date;
  onView: (e: Event) => void;
  onEdit: (e: Event) => void;
  onRemove: (e: Event) => void;
}

const th = 'h-[44px] px-[16px] text-left font-inter font-semibold text-[12px] leading-[16px] tracking-[0.4px] uppercase text-[var(--color-text-tertiary)] bg-[var(--color-bg-surface-subtle)] whitespace-nowrap';
const td = 'h-[64px] px-[16px] border-b border-[var(--color-border-default)] align-middle';

/** Events list (Figma 04.01). Completed and cancelled events are read-only, so they only get the eye. */
export default function EventsTable({ events, now, onView, onEdit, onRemove }: EventsTableProps) {
  return (
    <div className="relative w-full overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse">
        <thead>
          <tr>
            <th className={`${th} w-[40%]`}>Event</th>
            <th className={th}>Date &amp; time</th>
            <th className={th}>Shows on</th>
            <th className={`${th} w-[1%]`}>Status</th>
            <th className={`${th} w-[1%]`}><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {events.map((e) => {
            const status = effectiveStatus(e, now);
            const editable = status === 'draft' || status === 'published';
            const meta = [e.speaker, e.venue].filter(Boolean).join(' · ');
            const note = whenNote(e, now);
            return (
              <tr key={e.id} className="bg-[var(--color-bg-surface)] hover:bg-[var(--color-bg-hover)] transition-colors">
                {/* max-w-0 keeps a long title or message from widening the table: it truncates to the 40% column instead. */}
                <td className={`${td} max-w-0`}>
                  <button type="button" onClick={() => onView(e)} className="flex flex-col gap-[2px] text-left w-full min-w-0">
                    <span className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)] truncate max-w-full hover:underline">{e.title}</span>
                    {meta && <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)] truncate max-w-full">{meta}</span>}
                  </button>
                </td>
                <td className={td}>
                  <div className="flex flex-col gap-[2px]">
                    <span className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)] whitespace-nowrap">{dateTimeLabel(e.date)}</span>
                    {note && <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{note}</span>}
                  </div>
                </td>
                <td className={td}><ChannelPills compact channels={channelsOf(e)} /></td>
                <td className={`${td} whitespace-nowrap`}><StatusTag tone={STATUS_TAG[status].tone} label={STATUS_TAG[status].label} /></td>
                <td className={td}>
                  <div className="flex items-center justify-end gap-[2px]">
                    <IconButton variant="plain" icon="/icons/line/eye.svg" label={`View ${e.title}`} onClick={() => onView(e)} />
                    {editable && (
                      <>
                        <IconButton variant="plain" icon="/icons/line/edit.svg" label={`Edit ${e.title}`} onClick={() => onEdit(e)} />
                        <IconButton
                          variant="plain"
                          tone="danger"
                          icon="/icons/line/trash.svg"
                          label={status === 'draft' ? `Delete ${e.title}` : `Cancel ${e.title}`}
                          onClick={() => onRemove(e)}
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
