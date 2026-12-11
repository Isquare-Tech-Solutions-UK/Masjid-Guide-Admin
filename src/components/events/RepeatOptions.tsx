'use client';

import DateField from '@/components/ui/DateField';
import FilterTabs from '@/components/ui/FilterTabs';
import MaskIcon from '@/components/ui/MaskIcon';
import { DAY_SHORT, WEEKDAYS, dayIso, occurrences, repeatLabel, twelveHour, weekdayOf, type RepeatRule, type Weekday } from '@/lib/event-format';

interface RepeatOptionsProps {
  rule: RepeatRule;
  onChange: (rule: RepeatRule) => void;
  /** The first event's start, or null while the date or time is missing. */
  first: Date | null;
}

function Radio({ checked, onSelect, children }: { checked: boolean; onSelect: () => void; children: React.ReactNode }) {
  return (
    <label className="flex items-center gap-[10px] cursor-pointer min-h-[40px]">
      <input type="radio" className="peer sr-only" checked={checked} onChange={onSelect} />
      <span
        aria-hidden="true"
        className={`shrink-0 size-[20px] rounded-full flex items-center justify-center peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--color-border-brand)] ${checked ? 'bg-[var(--color-bg-brand)]' : 'bg-[var(--color-bg-surface)] border border-[var(--color-border-strong)]'}`}
      >
        {checked && <span className="size-[8px] rounded-full bg-[var(--color-bg-surface)]" />}
      </span>
      {children}
    </label>
  );
}

const text = 'font-inter text-[14px] leading-[20px] text-[var(--color-text-primary)]';

/** The repeat options under "Repeat this event" (Figma 04.04). */
export default function RepeatOptions({ rule, onChange, first }: RepeatOptionsProps) {
  const set = (patch: Partial<RepeatRule>) => onChange({ ...rule, ...patch });
  const startDay = first ? weekdayOf(first) : null;
  const toggleDay = (d: Weekday) => {
    if (d === startDay) return; // the first date is always one of the days
    set({ days: rule.days.includes(d) ? rule.days.filter((x) => x !== d) : [...rule.days, d] });
  };
  const dates = first ? occurrences(first, rule) : [];
  const label = first ? repeatLabel({ frequency: rule.frequency, interval: 1, days: rule.days, monthlyBy: rule.monthlyBy }, first) : '';
  const lastDate = dates[dates.length - 1];
  const ends =
    rule.ends === 'never'
      ? ' until you stop it'
      : lastDate
        ? `, until ${lastDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`
        : '';
  const nth = first ? Math.ceil(first.getDate() / 7) : 1;

  return (
    <div className="flex flex-col gap-[12px]">
      <div className="self-start">
        <FilterTabs
          label="Repeat"
          options={[{ key: 'weekly', label: 'Weekly' }, { key: 'monthly', label: 'Monthly' }]}
          active={rule.frequency}
          onChange={(frequency) => set({ frequency })}
        />
      </div>

      {rule.frequency === 'weekly' ? (
        <div className="flex flex-wrap items-center gap-[8px]">
          <span className={`${text} mr-[4px]`}>Every week on</span>
          {WEEKDAYS.map((d) => {
            const on = rule.days.includes(d) || d === startDay;
            return (
              <button
                key={d}
                type="button"
                aria-pressed={on}
                onClick={() => toggleDay(d)}
                className={`h-[36px] px-[14px] rounded-full font-inter font-medium text-[13px] leading-[18px] transition-colors ${on ? 'bg-[var(--color-bg-brand)] text-[var(--color-text-on-brand)]' : 'bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-hover)]'}`}
              >
                {DAY_SHORT[d]}
              </button>
            );
          })}
        </div>
      ) : (
        first && (
          <div className="flex flex-col">
            <Radio checked={rule.monthlyBy === 'date'} onSelect={() => set({ monthlyBy: 'date' })}>
              <span className={text}>{repeatLabel({ frequency: 'monthly', interval: 1, monthlyBy: 'date' }, first)}</span>
            </Radio>
            <Radio checked={rule.monthlyBy === 'weekday'} onSelect={() => set({ monthlyBy: 'weekday' })}>
              <span className={text}>{repeatLabel({ frequency: 'monthly', interval: 1, monthlyBy: 'weekday' }, first)}{nth >= 5 ? ' of the month' : ''}</span>
            </Radio>
          </div>
        )
      )}

      <div className="flex flex-col">
        <span className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-primary)] mb-[4px]">Ends</span>
        <Radio checked={rule.ends === 'never'} onSelect={() => set({ ends: 'never' })}>
          <span className={text}>Never</span>
        </Radio>
        <div className="flex items-center gap-[16px]">
          <Radio checked={rule.ends === 'on'} onSelect={() => set({ ends: 'on' })}>
            <span className={`${text} w-[48px]`}>On</span>
          </Radio>
          <div className="w-[180px]" onClick={() => rule.ends !== 'on' && set({ ends: 'on' })}>
            <DateField label="" value={rule.until} onChange={(until) => set({ until, ends: 'on' })} min={first ? dayIso(first) : undefined} weekday />
          </div>
        </div>
        <div className="flex items-center gap-[16px] mt-[8px]">
          <Radio checked={rule.ends === 'after'} onSelect={() => set({ ends: 'after' })}>
            <span className={`${text} w-[48px]`}>After</span>
          </Radio>
          <input
            type="number"
            min={2}
            max={200}
            aria-label="Number of dates"
            value={rule.count || ''}
            onFocus={() => set({ ends: 'after' })}
            onChange={(e) => set({ count: Number(e.target.value), ends: 'after' })}
            className="w-[72px] h-[40px] px-[12px] rounded-[8px] bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] outline-none focus:border-[1.5px] focus:border-[var(--color-border-brand)] font-inter text-[14px] leading-[20px] text-[var(--color-text-primary)]"
          />
          <span className={text}>times</span>
        </div>
      </div>

      {first && (
        <div className="flex items-center gap-[8px] px-[12px] py-[10px] rounded-[8px] bg-[var(--color-bg-brand-subtle)]">
          <MaskIcon src="/icons/line/calendar.svg" size={16} className="shrink-0 text-[var(--color-text-brand)]" />
          <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-secondary)]">
            <span className="font-medium text-[13px] text-[var(--color-text-brand)]">
              {label}, {twelveHour(first)}
              {ends}
            </span>
            {rule.ends === 'never'
              ? ' · each date gets its own reminder'
              : ` · ${dates.length} ${dates.length === 1 ? 'date' : 'dates'}, each with its own reminder`}
          </p>
        </div>
      )}
    </div>
  );
}
