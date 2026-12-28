'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import MaskIcon from './MaskIcon';
import WebButton from './WebButton';
import { fromIso, isoDay, shortDate } from '@/lib/prayer-day';

/*
 * Date Picker (Figma 🧩 Components → Docs / Date Picker; screens 04.09, 05.10, 06.07).
 * Single = one date; Range = From–To with presets. Weeks start Monday (UK),
 * today is outlined, days outside min/max are disabled. Today · Cancel · Apply.
 * Opens 8 px under its field, or above it when there's no room below.
 * Esc or a click outside cancels.
 */

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

const monthLabel = (y: number, m: number) => new Date(y, m, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
const monthOf = (iso: string) => { const d = fromIso(iso); return { y: d.getFullYear(), m: d.getMonth() }; };
const shiftMonth = ({ y, m }: { y: number; m: number }, by: number) => { const d = new Date(y, m + by, 1); return { y: d.getFullYear(), m: d.getMonth() }; };
const firstOfMonth = (y: number, m: number) => isoDay(new Date(y, m, 1));
const lastOfMonth = (y: number, m: number) => isoDay(new Date(y, m + 1, 0));
const todayIso = () => isoDay(new Date());

/** "Wed 14 Oct 2026" or "14 Oct 2026". */
export function fieldDate(iso: string, weekday = false): string {
  return weekday ? `${fromIso(iso).toLocaleDateString('en-GB', { weekday: 'short' })} ${shortDate(iso)}` : shortDate(iso);
}

function daysInclusive(from: string, to: string): number {
  return Math.round((fromIso(to).getTime() - fromIso(from).getTime()) / 86400000) + 1;
}

/* ───────────────────────── Month grid ───────────────────────── */

interface MonthProps {
  y: number;
  m: number;
  /** Single selection, or the range ends. */
  start?: string;
  end?: string;
  min?: string;
  max?: string;
  onPick: (iso: string) => void;
  onPrev?: () => void;
  onNext?: () => void;
}

function Month({ y, m, start, end, min, max, onPick, onPrev, onNext }: MonthProps) {
  const today = todayIso();
  const lead = (new Date(y, m, 1).getDay() + 6) % 7; // Monday first
  const count = new Date(y, m + 1, 0).getDate();
  const cells: (string | null)[] = [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => isoDay(new Date(y, m, i + 1)))];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
  const isRange = !!start && !!end && start !== end;

  const navButton = (dir: 'prev' | 'next', onClick?: () => void) =>
    onClick ? (
      <button type="button" onClick={onClick} aria-label={dir === 'prev' ? 'Previous month' : 'Next month'} className="size-[36px] flex items-center justify-center rounded-full text-[var(--color-icon-primary,#36394a)] hover:bg-[var(--color-bg-hover)]">
        <MaskIcon src={dir === 'prev' ? '/icons/ui/chevron-left.svg' : '/icons/ui/chevron-right.svg'} size={20} />
      </button>
    ) : <span className="size-[36px]" aria-hidden="true" />;

  return (
    <div className="flex flex-col gap-[4px] w-[280px]">
      <div className="flex items-center justify-between">
        {navButton('prev', onPrev)}
        <p className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-primary)]">{monthLabel(y, m)}</p>
        {navButton('next', onNext)}
      </div>
      <div className="flex">
        {WEEKDAYS.map((d) => (
          <span key={d} className="w-[40px] h-[28px] flex items-center justify-center font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{d}</span>
        ))}
      </div>
      <div className="flex flex-col gap-[2px]" role="grid" aria-label={monthLabel(y, m)}>
        {weeks.map((week, i) => (
          <div key={i} className="flex" role="row">
            {week.map((iso, j) => {
              if (!iso) return <span key={j} className="w-[40px] h-[36px]" />;
              const disabled = (!!min && iso < min) || (!!max && iso > max);
              const isStart = iso === start;
              const isEnd = iso === end;
              const ends = isStart || isEnd;
              const inRange = isRange && iso > start! && iso < end!;
              const band = isRange && (inRange || ends)
                ? `bg-[var(--color-bg-brand-subtle)] ${isStart ? 'rounded-l-[18px]' : ''} ${isEnd ? 'rounded-r-[18px]' : ''}`
                : '';
              const circle = ends
                ? 'bg-[var(--color-bg-brand)] text-[var(--color-text-on-brand)] font-medium'
                : iso === today && !inRange
                  ? 'border-[1.5px] border-[var(--color-border-brand)] text-[var(--color-text-brand)] font-medium'
                  : inRange
                    ? 'text-[var(--color-text-brand)]'
                    : disabled
                      ? 'text-[var(--color-text-disabled)]'
                      : 'text-[var(--color-text-primary)]';
              return (
                <span key={j} role="gridcell" className={`w-[40px] h-[36px] flex items-center justify-center ${band}`}>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onPick(iso)}
                    aria-pressed={ends}
                    aria-label={fieldDate(iso, true)}
                    className={`size-[34px] rounded-[17px] flex items-center justify-center font-inter text-[13px] leading-[18px] transition-colors disabled:cursor-not-allowed ${circle} ${!ends && !disabled ? 'hover:bg-[var(--color-bg-hover)]' : ''}`}
                  >
                    {fromIso(iso).getDate()}
                  </button>
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ───────────────────────── Pop-up shell ───────────────────────── */

const panelClass = 'bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] rounded-[12px] shadow-[0_4px_12px_-2px_rgba(0,0,0,0.12)]';

/** Places the panel 8 px under the anchor (or above it), on top of any modal. */
export function DatePopover({ anchorRef, onCancel, children }: { anchorRef: RefObject<HTMLElement | null>; onCancel: () => void; children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  const place = useCallback(() => {
    const a = anchorRef.current?.getBoundingClientRect();
    const p = panel.current;
    if (!a || !p) return;
    const h = p.offsetHeight;
    const w = p.offsetWidth;
    const below = a.bottom + 8;
    const top = below + h <= window.innerHeight - 8 || a.top - 8 - h < 8 ? below : a.top - 8 - h;
    const left = Math.max(8, Math.min(a.left, window.innerWidth - w - 8));
    setPos({ top, left });
  }, [anchorRef]);

  useLayoutEffect(place, [place, children]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      onCancel();
    };
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (panel.current?.contains(t) || anchorRef.current?.contains(t)) return;
      onCancel();
    };
    window.addEventListener('keydown', onKey, true);
    document.addEventListener('mousedown', onDown);
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [anchorRef, onCancel, place]);

  return createPortal(
    <div
      ref={panel}
      role="dialog"
      aria-label="Choose a date"
      style={{ top: pos?.top ?? -9999, left: pos?.left ?? -9999 }}
      className={`fixed z-[70] ${panelClass} ${pos ? 'animate-[popover-in_140ms_ease-out]' : 'invisible'}`}
    >
      {children}
    </div>,
    document.body
  );
}

/* ───────────────────────── Single ───────────────────────── */

interface SingleProps {
  value: string;
  min?: string;
  max?: string;
  onApply: (iso: string) => void;
  onCancel: () => void;
}

/** Date Picker, Type=Single: one month, Today · Cancel · Apply. */
export function SingleDatePanel({ value, min, max, onApply, onCancel }: SingleProps) {
  const [picked, setPicked] = useState(value);
  const [view, setView] = useState(() => monthOf(value || todayIso()));
  const today = todayIso();
  const todayAllowed = (!min || today >= min) && (!max || today <= max);

  return (
    <div className="flex flex-col gap-[12px] p-[16px]">
      <Month
        {...view}
        start={picked}
        end={picked}
        min={min}
        max={max}
        onPick={setPicked}
        onPrev={() => setView((v) => shiftMonth(v, -1))}
        onNext={() => setView((v) => shiftMonth(v, 1))}
      />
      <div className="h-px bg-[var(--color-border-default)]" />
      <div className="flex items-center justify-between">
        <button
          type="button"
          disabled={!todayAllowed}
          onClick={() => { setPicked(today); setView(monthOf(today)); }}
          className="h-[32px] px-[12px] rounded-[8px] font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-hover)] disabled:opacity-50"
        >
          Today
        </button>
        <div className="flex gap-[8px]">
          <WebButton variant="secondary" size="sm" onClick={onCancel}>Cancel</WebButton>
          <WebButton size="sm" onClick={() => picked && onApply(picked)} disabled={!picked}>Apply</WebButton>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── Range ───────────────────────── */

type PresetKey = 'this-month' | 'last-month' | 'last-3' | 'this-year' | 'custom';

function presetRange(key: Exclude<PresetKey, 'custom'>): [string, string] {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  switch (key) {
    case 'this-month': return [firstOfMonth(y, m), lastOfMonth(y, m)];
    case 'last-month': return [firstOfMonth(y, m - 1), lastOfMonth(y, m - 1)];
    case 'last-3': return [firstOfMonth(y, m - 2), lastOfMonth(y, m)];
    case 'this-year': return [isoDay(new Date(y, 0, 1)), isoDay(new Date(y, 11, 31))];
  }
}

const PRESETS: { key: PresetKey; label: string }[] = [
  { key: 'this-month', label: 'This month' },
  { key: 'last-month', label: 'Last month' },
  { key: 'last-3', label: 'Last 3 months' },
  { key: 'this-year', label: 'This year' },
  { key: 'custom', label: 'Custom range' },
];

interface RangeProps {
  from: string;
  to: string;
  min?: string;
  max?: string;
  onApply: (from: string, to: string) => void;
  onCancel: () => void;
}

/** Date Picker, Type=Range: presets, two months side by side, a summary, Cancel · Apply. */
export function RangeDatePanel({ from, to, min, max, onApply, onCancel }: RangeProps) {
  const [start, setStart] = useState(from);
  const [end, setEnd] = useState(to);
  const [custom, setCustom] = useState(false);
  const [view, setView] = useState(() => monthOf(from || todayIso()));
  const next = shiftMonth(view, 1);

  const clamp = (iso: string) => (min && iso < min ? min : max && iso > max ? max : iso);
  const matches = (key: PresetKey) => {
    if (key === 'custom') return false;
    const [a, b] = presetRange(key).map(clamp);
    return a === start && b === end;
  };
  const activePreset: PresetKey = custom ? 'custom' : PRESETS.find((p) => matches(p.key))?.key ?? 'custom';

  const choosePreset = (key: PresetKey) => {
    if (key === 'custom') { setCustom(true); return; }
    const [a, b] = presetRange(key).map(clamp);
    setCustom(false);
    setStart(a);
    setEnd(b);
    setView(monthOf(a));
  };

  // First click sets From, the second sets To (earlier than From → they swap).
  const pick = (iso: string) => {
    setCustom(true);
    if (!start || end) { setStart(iso); setEnd(''); return; }
    if (iso < start) { setEnd(start); setStart(iso); } else setEnd(iso);
  };

  const complete = !!start && !!end;
  return (
    <div className="flex items-stretch">
      <div className="flex flex-col gap-[2px] p-[12px] border-r border-[var(--color-border-default)]">
        {PRESETS.map((p) => {
          const on = p.key === activePreset;
          return (
            <button
              key={p.key}
              type="button"
              onClick={() => choosePreset(p.key)}
              aria-pressed={on}
              className={`w-[168px] px-[12px] py-[8px] rounded-[8px] text-left font-inter text-[13px] leading-[18px] transition-colors ${on ? 'bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)] font-medium' : 'text-[var(--color-text-primary)] hover:bg-[var(--color-bg-hover)]'}`}
            >
              {p.label}
            </button>
          );
        })}
      </div>
      <div className="flex flex-col gap-[12px] p-[16px]">
        <div className="flex gap-[24px]">
          <Month {...view} start={start} end={end || start} min={min} max={max} onPick={pick} onPrev={() => setView((v) => shiftMonth(v, -1))} />
          <Month {...next} start={start} end={end || start} min={min} max={max} onPick={pick} onNext={() => setView((v) => shiftMonth(v, 1))} />
        </div>
        <div className="h-px bg-[var(--color-border-default)]" />
        <div className="flex items-center justify-between gap-[12px]">
          <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">
            {complete
              ? `${shortDate(start)} – ${shortDate(end)} · ${daysInclusive(start, end)} ${daysInclusive(start, end) === 1 ? 'day' : 'days'}`
              : start ? `${shortDate(start)} – pick an end date` : 'Pick a start date'}
          </p>
          <div className="flex gap-[8px]">
            <WebButton variant="secondary" size="sm" onClick={onCancel}>Cancel</WebButton>
            <WebButton size="sm" onClick={() => complete && onApply(start, end)} disabled={!complete}>Apply</WebButton>
          </div>
        </div>
      </div>
    </div>
  );
}

