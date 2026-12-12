import type { Event } from '@/types';
import IconButton from '@/components/ui/IconButton';
import WebButton from '@/components/ui/WebButton';
import { dayIso, effectiveStatus, hhmm, parseLocal, type EventStatus } from '@/lib/event-format';

interface EventsCalendarProps {
  /** Any day in the month to show. */
  month: Date;
  events: Event[];
  now: Date;
  onMonthChange: (month: Date) => void;
  onOpen: (e: Event) => void;
}

const HEAD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MAX_CHIPS = 3;

const CHIP: Record<EventStatus, { box: string; time: string }> = {
  published: { box: 'bg-[var(--color-bg-brand-subtle)]', time: 'text-[var(--color-text-brand)]' },
  completed: { box: 'bg-[var(--color-bg-surface-subtle)]', time: 'text-[var(--color-text-secondary)]' },
  draft: { box: 'bg-[var(--color-bg-warning-subtle)]', time: 'text-[var(--color-text-warning)]' },
  cancelled: { box: 'bg-[var(--color-bg-surface-subtle)] line-through opacity-70', time: 'text-[var(--color-text-tertiary)]' },
};

/** The weeks shown for a month: Monday first, starting on or before the 1st. */
function gridDays(month: Date): Date[] {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const start = new Date(first);
  start.setDate(1 - ((first.getDay() + 6) % 7));
  const last = new Date(month.getFullYear(), month.getMonth() + 1, 0);
  const days: Date[] = [];
  for (const d = new Date(start); d <= last || days.length % 7 !== 0; d.setDate(d.getDate() + 1)) days.push(new Date(d));
  return days;
}

/** Month view of the events (Figma 04.02). */
export default function EventsCalendar({ month, events, now, onMonthChange, onOpen }: EventsCalendarProps) {
  const byDay = new Map<string, Event[]>();
  [...events]
    .sort((a, b) => a.date.localeCompare(b.date))
    .forEach((e) => {
      const key = e.date.slice(0, 10);
      byDay.set(key, [...(byDay.get(key) ?? []), e]);
    });
  const today = dayIso(now);
  const shift = (n: number) => onMonthChange(new Date(month.getFullYear(), month.getMonth() + n, 1));

  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-[8px] px-[20px] pb-[12px]">
        <h3 className="flex-1 font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">
          {month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
        </h3>
        <IconButton icon="/icons/ui/chevron-left.svg" label="Previous month" onClick={() => shift(-1)} />
        <WebButton variant="secondary" size="sm" onClick={() => onMonthChange(new Date(now.getFullYear(), now.getMonth(), 1))}>Today</WebButton>
        <IconButton icon="/icons/ui/chevron-left.svg" label="Next month" flip onClick={() => shift(1)} />
      </div>
      <div className="relative w-full overflow-x-auto">
        <div className="grid grid-cols-7 min-w-[840px]">
          {HEAD.map((h) => (
            <div key={h} className="h-[36px] px-[12px] flex items-center bg-[var(--color-bg-surface-subtle)] font-inter font-semibold text-[12px] leading-[16px] tracking-[0.4px] uppercase text-[var(--color-text-tertiary)]">
              {h}
            </div>
          ))}
          {gridDays(month).map((d, i) => {
            const key = dayIso(d);
            const inMonth = d.getMonth() === month.getMonth();
            const isToday = key === today;
            const list = byDay.get(key) ?? [];
            return (
              <div
                key={key}
                className={`min-h-[112px] p-[8px] flex flex-col gap-[4px] border-b border-[var(--color-border-default)] ${i % 7 !== 6 ? 'border-r' : ''}
                  ${isToday ? 'bg-[var(--color-bg-brand-subtle)]' : inMonth ? 'bg-[var(--color-bg-surface)]' : 'bg-[var(--color-bg-canvas)]'}`}
              >
                <span
                  className={`self-start font-inter font-medium text-[13px] leading-[18px] ${isToday ? 'size-[22px] rounded-full bg-[var(--color-bg-brand)] text-[var(--color-text-on-brand)] flex items-center justify-center' : inMonth ? 'text-[var(--color-text-primary)]' : 'text-[var(--color-text-tertiary)]'}`}
                >
                  {d.getDate()}
                </span>
                {list.slice(0, MAX_CHIPS).map((e) => {
                  const style = CHIP[effectiveStatus(e, now)];
                  return (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => onOpen(e)}
                      title={e.title}
                      className={`flex items-center gap-[6px] px-[6px] py-[2px] rounded-[4px] text-left min-w-0 hover:brightness-95 ${style.box}`}
                    >
                      <span className={`font-inter font-medium text-[12px] leading-[16px] shrink-0 ${style.time}`}>{hhmm(parseLocal(e.date))}</span>
                      <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-primary)] truncate">{e.title}</span>
                    </button>
                  );
                })}
                {list.length > MAX_CHIPS && (
                  <span className="px-[6px] font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">+{list.length - MAX_CHIPS} more</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <div className="flex items-center gap-[16px] px-[20px] py-[12px]">
        {[
          { label: 'Published', box: 'bg-[var(--color-bg-brand-subtle)]' },
          { label: 'Draft', box: 'bg-[var(--color-bg-warning-subtle)]' },
          { label: 'Completed or cancelled', box: 'bg-[var(--color-bg-surface-subtle)]' },
        ].map((l) => (
          <span key={l.label} className="flex items-center gap-[6px] font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">
            <span className={`size-[10px] rounded-[2px] ${l.box}`} aria-hidden="true" />
            {l.label}
          </span>
        ))}
      </div>
    </div>
  );
}
