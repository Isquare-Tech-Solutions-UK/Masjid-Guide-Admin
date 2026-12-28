import PrayerDayCard from '@/components/home/PrayerDayCard';
import IconButton from '@/components/ui/IconButton';
import Badge from '@/components/ui/Badge';
import { PRAYERS, type PrayerKey } from '@/lib/prayer-day';
import type { PrayersData } from '@/types/prayer-times';

interface TodayCardProps {
  dateLabel: string;
  hijri: string | null;
  isToday: boolean;
  prayers: PrayersData | null;
  current: PrayerKey | null;
  next: PrayerKey | null;
  /** "Last updated by Imran Khan · 3 Oct, 10:12" */
  updatedLine: string | null;
  loading: boolean;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  onAddTimes: () => void;
}

/** The day card on Prayer Times (Figma 03.01 "Today"): a day navigator and the six times. */
export default function TodayCard(props: TodayCardProps) {
  const { dateLabel, hijri, isToday, prayers, current, next, updatedLine, loading } = props;
  return (
    <section className="flex flex-col gap-[16px] p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
      <div className="flex flex-wrap items-center gap-[12px]">
        <IconButton icon="/icons/ui/chevron-left.svg" label="Previous day" onClick={props.onPrev} />
        <div className="flex flex-col min-w-0">
          <p className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">{dateLabel}</p>
          {hijri && <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-brand)]">{hijri}</p>}
        </div>
        <IconButton icon="/icons/ui/chevron-left.svg" label="Next day" onClick={props.onNext} flip />
        {isToday ? (
          <Badge label="Today" tone="brand" />
        ) : (
          <button type="button" onClick={props.onToday} className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-brand)] hover:underline">
            Go to today
          </button>
        )}
        <span className="flex-1" />
        {updatedLine && <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{updatedLine}</p>}
      </div>

      {loading ? (
        <div className="flex gap-[12px]">
          {PRAYERS.map((p) => <div key={p.key} className="flex-1 h-[136px] rounded-[16px] bg-[var(--color-bg-canvas)] animate-pulse" />)}
        </div>
      ) : prayers ? (
        <div className="flex gap-[12px] overflow-x-auto">
          {PRAYERS.map(({ key, label }) => {
            const p = prayers[key];
            return (
              <PrayerDayCard
                key={key}
                prayer={key}
                label={label}
                main={key === 'sunrise' ? '—' : p?.jamah || p?.athan || '—'}
                begins={p?.athan || '—'}
                state={isToday && key === current ? 'current' : isToday && key === next ? 'next' : 'normal'}
              />
            );
          })}
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-[12px] p-[16px] rounded-[16px] bg-[var(--color-bg-canvas)]">
          <p className="flex-1 font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">
            No times for this day yet. People see an empty day in the app until you add them.
          </p>
          <button type="button" onClick={props.onAddTimes} className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-brand)] hover:underline">
            Add times
          </button>
        </div>
      )}
    </section>
  );
}
