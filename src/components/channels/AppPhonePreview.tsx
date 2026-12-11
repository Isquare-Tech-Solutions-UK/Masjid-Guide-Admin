'use client';

import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import type { PreviewContent } from '@/lib/preview-content';
import type { PreviewRow } from '@/lib/tv-preview';

/*
 * The member app's Home tab (MG App, lib/presentation/home), drawn the way the
 * app draws it: the same sizes in points, fonts, palette, icons and wording,
 * on a 390 x 844 screen that is then scaled into the phone. The brand colour
 * replaces the app's green, as the app does when it is branded for a masjid.
 */

const SCREEN_W = 390;
const SCREEN_H = 844;
/** Status bar with the Dynamic Island (top safe area). */
const TOP_INSET = 47;
/** Home indicator (bottom safe area). */
const BOTTOM_INSET = 34;
/** DashboardBottomNavigation: how far Donate rises, and the bar's height. */
const NAV_RAISE = 26;
const NAV_BAR = 60;

const ICON = (name: string) => `/icons/app/${name}.svg`;

const PRAYER_ICON: Record<string, string> = {
  fajr: ICON('prayer-fajr'),
  sunrise: ICON('prayer-sunrise'),
  zuhr: ICON('prayer-zuhr'),
  jumuah: ICON('prayer-zuhr'),
  asr: ICON('prayer-asr'),
  maghrib: ICON('prayer-maghrib'),
  isha: ICON('prayer-isha'),
};

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

type RowState = 'past' | 'current' | 'next' | 'upcoming';

interface Slot {
  key: string;
  kind: PreviewRow['key'] | 'jumuah';
  name: string;
  begins: string;
  jamaah: string;
  start: Date | null;
  state: RowState;
}

function at(hhmm: string, day: Date): Date | null {
  const m = /^(\d{1,2}):(\d{2})/.exec(hhmm.trim());
  if (!m) return null;
  const d = new Date(day);
  d.setHours(Number(m[1]), Number(m[2]), 0, 0);
  return d;
}

/** HomeTimetable.rows: on a Friday with Jumu'ah times, Jumu'ah takes Zuhr's place. */
function slotsFor(content: PreviewContent, now: Date): Slot[] {
  const friday = now.getDay() === 5 && content.jumuahSlots.length > 0;
  const raw: Omit<Slot, 'start' | 'state'>[] = [];
  for (const r of content.rows) {
    if (r.key === 'zuhr' && friday) {
      const many = content.jumuahSlots.length > 1;
      content.jumuahSlots.forEach((s, i) => {
        raw.push({
          key: `jumuah-${i}`,
          kind: 'jumuah',
          name: s.label?.trim() || (many ? `Jumu'ah ${i + 1}` : "Jumu'ah"),
          begins: s.khutbah?.trim() || s.begins?.trim() || s.jamah,
          jamaah: s.jamah,
        });
      });
    } else {
      raw.push({ key: r.key, kind: r.key, name: r.label, begins: r.begins, jamaah: r.key === 'sunrise' ? '' : r.jamaah });
    }
  }
  const starts = raw.map((r) => at(r.begins, now));
  let current = -1;
  starts.forEach((s, i) => {
    if (s && now >= s) current = i;
  });
  let next = -1;
  for (let i = current + 1; i < raw.length; i++) {
    if (raw[i].kind !== 'sunrise' && starts[i]) {
      next = i;
      break;
    }
  }
  const currentIsSunrise = current >= 0 && raw[current].kind === 'sunrise';
  return raw.map((r, i) => ({
    ...r,
    start: starts[i],
    state:
      i === current && !currentIsSunrise
        ? 'current'
        : i <= current
          ? 'past'
          : i === next && r.kind === 'jumuah'
            ? 'next'
            : 'upcoming',
  }));
}

/** HomeTimetable.nextPrayer: today's next prayer, then tomorrow's Fajr after Isha. */
function nextPrayer(slots: Slot[], now: Date): { slot: Slot; from: Date; at: Date } | null {
  const prayers = slots.filter((s) => s.kind !== 'sunrise' && s.start);
  if (!prayers.length) return null;
  for (let i = 0; i < prayers.length; i++) {
    const s = prayers[i];
    if (s.start! > now) {
      const from = i === 0 ? new Date(prayers[prayers.length - 1].start!.getTime() - 86_400_000) : prayers[i - 1].start!;
      return { slot: s, from, at: s.start! };
    }
  }
  const fajr = prayers[0];
  return { slot: fajr, from: prayers[prayers.length - 1].start!, at: new Date(fajr.start!.getTime() + 86_400_000) };
}

const two = (n: number) => String(n).padStart(2, '0');

function countdown(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${two(Math.floor(s / 3600))}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`;
}

/** The coming Friday, as the app's "Next Jumu'ah" line: "Fri 18 Dec". */
function comingFriday(now: Date): string {
  const d = new Date(now);
  d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7 || 7));
  return `${DAYS[d.getDay()].slice(0, 3)} ${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`;
}

function Icon({ src, size, color, className = '' }: { src: string; size: number; color: string; className?: string }) {
  const style = { '--icon': `url("${src}")`, width: size, height: size, color } as CSSProperties;
  return <span aria-hidden="true" className={`mask-icon shrink-0 ${className}`} style={style} />;
}

/** _OnBrandBox: the see-through panels on the green header. */
function OnBrand({ radius, className = '', children }: { radius: number; className?: string; children: ReactNode }) {
  return (
    <span className={`bg-white/[0.12] border border-white/20 ${className}`} style={{ borderRadius: radius }}>
      {children}
    </span>
  );
}

interface AppPhonePreviewProps {
  name: string;
  colour: string;
  logoUrl?: string | null;
  content: PreviewContent;
  /** The phone's outer width in px. */
  width?: number;
}

/**
 * The member app's Home in the chosen name and brand colour (Figma 09.26),
 * with the masjid's own prayer times and a live countdown.
 */
export default function AppPhonePreview({ name, colour, logoUrl, content, width = 300 }: AppPhonePreviewProps) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const bezel = 10;
  const screenW = width - bezel * 2;
  const scale = screenW / SCREEN_W;

  // AppPalette, with the brand colour in place of #077734.
  const p = {
    canvas: '#F6F7F9',
    surface: '#FFFFFF',
    brand: colour,
    brandSubtle: `color-mix(in srgb, ${colour} 7%, white)`,
    brandMuted: `color-mix(in srgb, ${colour} 17%, white)`,
    text: '#1A1B25',
    text2: '#666D80',
    text3: '#818898',
    onBrandMuted: 'rgba(255,255,255,0.72)',
    icon2: '#818898',
    border: '#ECEFF3',
  };

  const slots = slotsFor(content, now);
  const next = nextPrayer(slots, now);
  const left = next ? next.at.getTime() - now.getTime() : 0;
  const total = next ? next.at.getTime() - next.from.getTime() : 1;
  const progress = next ? Math.min(1, Math.max(0, 1 - left / total)) : 1;
  const friday = now.getDay() === 5;
  const jumuahLine = !friday && content.jumuahSlots.length > 0 ? `Next Jumu’ah · ${comingFriday(now)} · ${content.jumuahSlots.map((s) => s.jamah).join(' · ')}` : null;
  const dateLabel = `${DAYS[now.getDay()]}, ${now.getDate()} ${MONTHS[now.getMonth()]}`;

  // The ring: 88 pt, 6 pt stroke, track brandMuted, fill brand from 12 o'clock.
  const r = 41;
  const circ = 2 * Math.PI * r;

  const overline = 'font-urbanist font-bold text-[11px] leading-[14px] tracking-[0.8px] uppercase';
  const numeric = { fontVariantNumeric: 'tabular-nums' } as CSSProperties;

  return (
    <div className="mx-auto rounded-[52px] bg-[#0d0d12] shadow-[0px_12px_32px_rgba(13,13,18,0.22)]" style={{ width, padding: bezel }} aria-label="Phone preview">
      <div className="relative overflow-hidden rounded-[42px]" style={{ width: screenW, height: SCREEN_H * scale }}>
        <div className="absolute left-0 top-0 origin-top-left" style={{ width: SCREEN_W, height: SCREEN_H, transform: `scale(${scale})`, background: p.canvas }}>
          {/* Header (HomeHeader), bottomInset 6 */}
          <div className="flex flex-col" style={{ background: p.brand, padding: `${TOP_INSET + 8}px 20px 6px` }}>
            <div className="flex items-center">
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logoUrl} alt="" className="size-[40px] rounded-[12px] object-cover bg-white" />
              ) : (
                <OnBrand radius={12} className="p-[8px] flex">
                  <Icon src={ICON('mosque')} size={24} color="#fff" />
                </OnBrand>
              )}
              <div className="flex-1 min-w-0 flex flex-col gap-[2px] ml-[12px]">
                <span className="font-urbanist font-semibold text-[18px] leading-[24px] text-white truncate">{name}</span>
                {content.town && <span className="font-inter text-[12px] leading-[16px] truncate" style={{ color: p.onBrandMuted }}>{content.town}</span>}
              </div>
              <OnBrand radius={999} className="ml-[12px] flex items-center gap-[6px] px-[12px] py-[8px]">
                <Icon src={ICON('discover')} size={18} color="#fff" />
                <span className="font-urbanist font-semibold text-[12px] leading-[16px] text-white">Qibla</span>
              </OnBrand>
            </div>
            <OnBrand radius={16} className="mt-[20px] flex items-center p-[6px]">
              <span className="p-[8px] flex"><Icon src={ICON('chevron-left')} size={20} color="#fff" /></span>
              <span className="flex-1 min-w-0 flex flex-col items-center">
                <span className="font-urbanist font-semibold text-[16px] leading-[20px] text-white truncate">{dateLabel}</span>
                <span className="font-inter font-medium text-[12px] leading-[16px] truncate" style={{ color: p.onBrandMuted }}>{content.hijri || ' '}</span>
              </span>
              <span className="p-[8px] flex"><Icon src={ICON('chevron-right')} size={20} color="#fff" /></span>
            </OnBrand>
          </div>

          {/* HomeCardOverlap + NextPrayerCard */}
          <div className="relative">
            <div className="absolute inset-x-0 top-0 h-[58px] rounded-b-[28px]" style={{ background: p.brand }} />
            {next && (
              <div className="relative mx-[20px] flex items-center gap-[16px] p-[20px] rounded-[20px] border shadow-[0px_4px_12px_-2px_rgba(13,13,18,0.06),0px_2px_4px_rgba(13,13,18,0.04)]" style={{ background: p.surface, borderColor: p.border }}>
                <div className="flex-1 min-w-0 flex flex-col gap-[2px]">
                  <span className={overline} style={{ color: p.text3 }}>Next prayer</span>
                  <span className="font-urbanist font-bold text-[28px] leading-[34px] tracking-[-0.5px] truncate" style={{ color: p.text }}>{next.slot.name}</span>
                  <span className="font-inter font-medium text-[12px] leading-[16px]" style={{ color: p.text2 }}>
                    {next.slot.kind === 'jumuah'
                      ? next.slot.begins === next.slot.jamaah
                        ? `Salah ${next.slot.jamaah}`
                        : `Khutbah ${next.slot.begins} · Salah ${next.slot.jamaah}`
                      : `Adhan ${next.slot.begins} · Jama’ah ${next.slot.jamaah || '–'}`}
                  </span>
                </div>
                <span className="relative shrink-0 size-[88px] flex items-center justify-center">
                  <svg width="88" height="88" viewBox="0 0 88 88" className="absolute inset-0" aria-hidden="true">
                    <circle cx="44" cy="44" r={r} fill="none" strokeWidth="6" style={{ stroke: p.brandMuted }} />
                    {progress > 0 && (
                      <circle cx="44" cy="44" r={r} fill="none" strokeWidth="6" strokeLinecap="round" stroke={p.brand} strokeDasharray={`${circ * progress} ${circ}`} transform="rotate(-90 44 44)" />
                    )}
                  </svg>
                  <span className="relative flex flex-col items-center">
                    <span className="font-inter font-medium text-[14px] leading-[20px]" style={{ color: p.brand, ...numeric }}>{countdown(left)}</span>
                    <span className="font-inter text-[12px] leading-[16px]" style={{ color: p.text3 }}>remaining</span>
                  </span>
                </span>
              </div>
            )}
          </div>

          {/* Timetable */}
          <div className="flex flex-col px-[20px] pt-[20px]">
            <div className={`flex items-center pl-[52px] pr-[16px] pb-[4px] ${overline}`} style={{ color: p.text3 }}>
              <span className="flex-1">Prayer</span>
              <span className="ml-[12px] min-w-[64px] text-right">Begins</span>
              <span className="ml-[12px] min-w-[64px] text-right">Jama’ah</span>
            </div>
            {slots.map((s) => {
              const c =
                s.state === 'current'
                  ? { bg: p.brand, border: p.brand, name: '#fff', begins: p.onBrandMuted, jamaah: '#fff', icon: '#fff' }
                  : s.state === 'past'
                    ? { bg: p.surface, border: p.border, name: p.text3, begins: p.text3, jamaah: p.text3, icon: p.icon2 }
                    : s.state === 'next'
                      ? { bg: p.brandSubtle, border: p.brand, name: p.text, begins: p.text2, jamaah: p.brand, icon: p.brand }
                      : { bg: p.surface, border: p.border, name: p.text, begins: p.text2, jamaah: p.text, icon: p.brand };
              const badge = s.state === 'current' ? 'Now' : s.state === 'next' ? 'Next' : null;
              return (
                <div key={s.key} className="mt-[6px] min-h-[56px] flex items-center px-[16px] py-[8px] rounded-[12px] border" style={{ background: c.bg, borderColor: c.border }}>
                  <Icon src={PRAYER_ICON[s.kind]} size={24} color={c.icon} />
                  <span className="flex-1 min-w-0 flex items-center gap-[8px] ml-[12px]">
                    <span className="font-urbanist font-semibold text-[16px] leading-[22px] truncate" style={{ color: c.name }}>{s.name}</span>
                    {badge && (
                      <span className="px-[8px] py-[2px] rounded-full font-urbanist font-semibold text-[12px] leading-[16px] text-white" style={{ background: s.state === 'current' ? 'rgba(255,255,255,0.12)' : p.brand }}>
                        {badge}
                      </span>
                    )}
                  </span>
                  <span className="ml-[12px] min-w-[64px] text-right font-inter font-medium text-[14px] leading-[20px]" style={{ color: c.begins, ...numeric }}>{s.begins}</span>
                  <span className="ml-[12px] min-w-[64px] text-right font-inter font-semibold text-[16px] leading-[20px]" style={{ color: c.jamaah, ...numeric }}>{s.jamaah || '–'}</span>
                </div>
              );
            })}
            {jumuahLine && (
              <p className="mt-[16px] text-center font-inter font-medium text-[12px] leading-[16px]" style={{ color: p.text2 }}>{jumuahLine}</p>
            )}
          </div>

          {/* Status bar on the brand colour */}
          <div className="absolute inset-x-0 top-0 flex items-center justify-between px-[32px]" style={{ height: TOP_INSET, background: p.brand }}>
            <span className="font-inter font-semibold text-[17px] leading-[22px] text-white pt-[4px]" style={numeric}>{`${now.getHours()}:${two(now.getMinutes())}`}</span>
            <span className="flex items-center gap-[6px] pt-[4px]" aria-hidden="true">
              <span className="flex items-end gap-[2px] h-[12px]">
                {[4, 6, 9, 12].map((h) => <span key={h} className="w-[3px] rounded-[1px] bg-white" style={{ height: h }} />)}
              </span>
              <span className="w-[25px] h-[12px] rounded-[4px] border border-white/50 p-[1.5px]"><span className="block h-full w-[80%] rounded-[2px] bg-white" /></span>
            </span>
          </div>
          <span className="absolute left-1/2 top-[11px] -translate-x-1/2 w-[124px] h-[36px] rounded-full bg-[#0d0d12]" aria-hidden="true" />

          {/* DashboardBottomNavigation */}
          <div className="absolute inset-x-0 bottom-0" style={{ height: NAV_RAISE + NAV_BAR + BOTTOM_INSET }}>
            <div className="absolute inset-x-0 bottom-0 border-t shadow-[0px_-4px_12px_rgba(13,13,18,0.10)]" style={{ top: NAV_RAISE, background: p.surface, borderColor: p.border }}>
              <div className="flex items-end px-[8px] pt-[8px]">
                {[
                  { label: 'Home', icon: 'home-filled', on: true },
                  { label: 'Calendar', icon: 'calendar' },
                  { label: 'Donate', donate: true },
                  { label: 'Updates', icon: 'notification' },
                  { label: 'Settings', icon: 'setting' },
                ].map((t) =>
                  t.donate ? (
                    <span key={t.label} className="flex-1 pt-[32px] pb-[4px] text-center font-urbanist font-semibold text-[12px] leading-[16px]" style={{ color: p.brand }}>Donate</span>
                  ) : (
                    <span key={t.label} className="flex-1 flex flex-col items-center gap-[4px] py-[4px]">
                      <Icon src={ICON(t.icon!)} size={24} color={t.on ? p.brand : p.icon2} />
                      <span className="font-urbanist font-semibold text-[12px] leading-[16px]" style={{ color: t.on ? p.brand : p.text3 }}>{t.label}</span>
                    </span>
                  ),
                )}
              </div>
              <span className="absolute left-1/2 bottom-[8px] -translate-x-1/2 w-[134px] h-[5px] rounded-full bg-[#0d0d12]" aria-hidden="true" />
            </div>
            <span
              className="absolute left-1/2 top-0 -translate-x-1/2 p-[12px] rounded-full border-[4px] border-white flex"
              style={{ background: p.brand, boxShadow: `0px 8px 20px -4px color-mix(in srgb, ${colour} 32%, transparent)` }}
            >
              <Icon src={ICON('charity')} size={28} color="#fff" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
