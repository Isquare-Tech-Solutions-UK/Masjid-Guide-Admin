import IconButton from '@/components/ui/IconButton';
import Badge from '@/components/ui/Badge';
import MaskIcon from '@/components/ui/MaskIcon';
import EmptyState from '@/components/ui/EmptyState';
import { PRAYERS, fromIso, isFriday, savedHijri, computedHijri } from '@/lib/prayer-day';
import type { PrayerTimeResponse } from '@/types/prayer-times';

interface MonthTableProps {
  title: string;
  hijriRange: string | null;
  /** Every day of the month, YYYY-MM-DD, with its saved times if any. */
  days: { iso: string; saved: PrayerTimeResponse | null }[];
  todayIso: string;
  loading: boolean;
  onPrev: () => void;
  onNext: () => void;
  onExport: () => void;
  onEdit: (iso: string, saved: PrayerTimeResponse | null) => void;
  /** For a month with no times at all (Figma 12.04). */
  onUpload: () => void;
  onTypeIn: () => void;
}

const header = 'font-inter font-semibold text-[12px] leading-[16px] tracking-[0.4px] uppercase text-[var(--color-text-tertiary)]';

/** The month table on Prayer Times (Figma 03.01 "Monthly timetable"). */
export default function MonthTable({ title, hijriRange, days, todayIso, loading, onPrev, onNext, onExport, onEdit, onUpload, onTypeIn }: MonthTableProps) {
  const anySaved = days.some((d) => d.saved);
  const empty = !loading && !anySaved && days.length > 0;
  const firstIso = days[0]?.iso ?? todayIso;
  const notYet = firstIso > todayIso;
  const monthName = days.length ? fromIso(firstIso).toLocaleDateString('en-GB', { month: 'long' }) : '';
  return (
    <section className="flex flex-col rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] overflow-hidden">
      <div className="flex items-center gap-[12px] px-[24px] py-[16px]">
        <div className="flex-1 min-w-0 flex flex-col gap-[2px]">
          <h2 className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">{title}</h2>
          {hijriRange && <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-brand)]">{hijriRange}</p>}
        </div>
        <IconButton icon="/icons/ui/chevron-left.svg" label="Previous month" onClick={onPrev} />
        <IconButton icon="/icons/ui/chevron-left.svg" label="Next month" onClick={onNext} flip />
        <button
          type="button"
          onClick={onExport}
          disabled={!anySaved}
          className="h-[32px] px-[12px] rounded-[8px] font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-hover)] disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Export CSV
        </button>
      </div>

      {empty ? (
        <>
          {notYet && (
            <p className="mx-[24px] px-[12px] py-[10px] rounded-[8px] bg-[var(--color-bg-gold-subtle)] font-inter text-[13px] leading-[18px] text-[var(--color-text-gold)]">
              From 1 {monthName}, people will see “Times not available” until these are added.
            </p>
          )}
          <EmptyState
            icon="/icons/islamic/salah.svg"
            title={`No prayer times for ${monthName} yet`}
            action={{ label: 'Upload a file', onClick: onUpload }}
            secondary={{ label: 'Type them in instead', onClick: onTypeIn }}
          >
            Upload your timetable file, or type the times in. It takes about 5 minutes for the whole month.
          </EmptyState>
        </>
      ) : (
      <div className="overflow-x-auto">
        <div className="min-w-[960px]">
          <div className="flex items-center gap-[8px] px-[24px] py-[12px] bg-[var(--color-bg-surface-subtle)]">
            <p className={`${header} w-[190px] shrink-0`}>Date</p>
            {PRAYERS.map((p) => (
              <p key={p.key} className={`${header} flex-1 min-w-0`}>{p.key === 'zuhr' ? 'Zuhr · Jumu’ah' : p.label}</p>
            ))}
            <span className="w-[56px] shrink-0" />
          </div>
          <div className="flex items-center gap-[16px] px-[24px] py-[8px]">
            <Legend color="var(--color-text-secondary)" label="Begins" />
            <Legend color="var(--color-text-brand)" label="Jama’ah" />
          </div>

          {loading
            ? Array.from({ length: 8 }, (_, i) => (
                <div key={i} className="h-[65px] border-t border-[var(--color-border-default)] px-[24px] py-[12px]">
                  <div className="h-full rounded-[8px] bg-[var(--color-bg-canvas)] animate-pulse" />
                </div>
              ))
            : days.map(({ iso, saved }) => (
                <DayRow key={iso} iso={iso} saved={saved} isToday={iso === todayIso} onEdit={() => onEdit(iso, saved)} />
              ))}
        </div>
      </div>
      )}
    </section>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-[6px]">
      <span className="size-[8px] rounded-full" style={{ background: color }} aria-hidden="true" />
      <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-secondary)]">{label}</span>
    </span>
  );
}

function DayRow({ iso, saved, isToday, onEdit }: { iso: string; saved: PrayerTimeResponse | null; isToday: boolean; onEdit: () => void }) {
  const friday = isFriday(iso);
  const date = fromIso(iso);
  const label = date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const hijri = savedHijri(saved) ?? computedHijri(iso);
  const jumuah = friday ? (saved?.jumuahTimes ?? []).map((j) => j.jamah).filter(Boolean) : [];
  const bg = isToday ? 'bg-[var(--color-bg-brand-subtle)]' : friday ? 'bg-[var(--color-bg-gold-subtle)]' : 'bg-[var(--color-bg-surface)]';

  return (
    <div className={`flex items-center gap-[8px] px-[24px] py-[12px] border-t border-[var(--color-border-default)] ${bg}`}>
      <div className="w-[190px] shrink-0 flex flex-col">
        <div className="flex items-center gap-[6px]">
          <p className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)] whitespace-nowrap">{label}</p>
          {isToday ? <Badge label="Today" tone="solid" /> : friday ? <Badge label="Jumu’ah" tone="gold" /> : null}
        </div>
        <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)] whitespace-nowrap">{hijri}</p>
      </div>
      {PRAYERS.map(({ key }) => {
        const p = saved?.prayers?.[key];
        const second = key === 'sunrise' ? null : key === 'zuhr' && jumuah.length ? jumuah.join(' · ') : p?.jamah;
        return (
          <div key={key} className="flex-1 min-w-0 flex flex-col font-inter font-medium text-[14px] leading-[20px] whitespace-nowrap">
            <span className="text-[var(--color-text-secondary)]">{p?.athan || '—'}</span>
            <span className={key === 'sunrise' || !second ? 'text-[var(--color-text-tertiary)]' : key === 'zuhr' && jumuah.length ? 'text-[var(--color-text-gold)]' : 'text-[var(--color-text-brand)]'}>
              {second || '—'}
            </span>
          </div>
        );
      })}
      <div className="w-[56px] shrink-0 flex justify-end">
        <button
          type="button"
          onClick={onEdit}
          aria-label={saved ? `Edit ${label}` : `Add times for ${label}`}
          title={saved ? 'Edit this day' : 'Add times'}
          className="size-[32px] flex items-center justify-center rounded-[8px] text-[var(--color-icon-secondary)] hover:bg-[var(--color-bg-hover)] hover:text-[var(--color-text-primary)]"
        >
          <MaskIcon src="/icons/line/edit.svg" size={20} />
        </button>
      </div>
    </div>
  );
}
