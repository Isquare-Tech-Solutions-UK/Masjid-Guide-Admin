import type { CSSProperties } from 'react';
import PhoneFrame from '@/components/preview/PhoneFrame';
import MaskIcon from '@/components/ui/MaskIcon';
import type { PreviewContent } from '@/lib/preview-content';
import type { PreviewRow } from '@/lib/tv-preview';
import AppIcon from './AppIcon';

const ROW_ICON: Record<PreviewRow['key'], string> = {
  fajr: '/icons/home/fajr.svg',
  sunrise: '/icons/home/sunrise.svg',
  zuhr: '/icons/home/zuhr.svg',
  asr: '/icons/home/asr.svg',
  maghrib: '/icons/home/maghrib.svg',
  isha: '/icons/home/isha.svg',
};

/** "00:46:00" until the next Jama'ah. */
function countdown(minutes: number): string {
  const m = Math.max(0, minutes);
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}:00`;
}

/** The prayer being prayed now: the last one that has begun (not Sunrise). */
function currentKey(rows: PreviewRow[]): PreviewRow['key'] | null {
  const begun = rows.filter((r) => r.passed && r.key !== 'sunrise');
  return begun.length ? begun[begun.length - 1].key : null;
}

interface AppPhonePreviewProps {
  name: string;
  colour: string;
  logoUrl?: string | null;
  content: PreviewContent;
}

/**
 * The member app's Home (MG App 02.01 · Today) in the chosen name and brand
 * colour (Figma 09.26 "Icon preview"), with today's prayer times.
 */
export default function AppPhonePreview({ name, colour, logoUrl, content }: AppPhonePreviewProps) {
  const brand = {
    '--color-bg-brand': colour,
    '--color-text-brand': colour,
    '--color-border-brand': colour,
    '--color-bg-brand-subtle': `color-mix(in srgb, ${colour} 10%, white)`,
  } as CSSProperties;
  const now = currentKey(content.rows);
  const next = content.next;
  const left = next.inMinutes;
  const ring = Math.min(1, Math.max(0.08, 1 - left / 180));

  return (
    <div style={brand}>
      <PhoneFrame masjidName={name} push={null} noPushNote="" tab="home" brandTop>
        <div className="relative flex flex-col gap-[8px] px-[10px] pb-[34px] bg-[var(--color-bg-brand)] text-white">
          <div className="flex items-center gap-[6px] pt-[2px]">
            <span className="shrink-0 size-[22px] rounded-[6px] bg-white/15 flex items-center justify-center overflow-hidden">
              {logoUrl ? <AppIcon colour={colour} logoUrl={logoUrl} size={22} /> : <MaskIcon src="/icons/nav/mosque.svg" size={13} />}
            </span>
            <div className="flex-1 min-w-0 flex flex-col">
              <span className="font-urbanist font-semibold text-[10px] leading-[13px] truncate">{name}</span>
              {content.town && <span className="font-inter text-[7px] leading-[9px] text-white/70 truncate">{content.town}</span>}
            </div>
            <span className="shrink-0 px-[7px] py-[3px] rounded-full bg-white/15 font-inter font-medium text-[7px] leading-[9px]">Qibla</span>
          </div>
          <div className="flex items-center gap-[4px] px-[6px] py-[5px] rounded-[8px] bg-white/12">
            <MaskIcon src="/icons/ui/chevron-left.svg" size={10} />
            <span className="flex-1 min-w-0 flex flex-col items-center">
              <span className="font-inter font-medium text-[8px] leading-[10px] truncate">{content.dayMonth}</span>
              {content.hijri && <span className="font-inter text-[6px] leading-[8px] text-white/75 truncate">{content.hijri}</span>}
            </span>
            <MaskIcon src="/icons/ui/chevron-left.svg" size={10} className="rotate-180" />
          </div>
        </div>

        <div className="relative -mt-[28px] mx-[10px] flex items-center gap-[8px] p-[10px] rounded-[12px] bg-[var(--color-bg-surface)] shadow-[0px_2px_8px_rgba(13,13,18,0.08)]">
          <div className="flex-1 min-w-0 flex flex-col gap-[1px]">
            <span className="font-inter font-semibold text-[6px] leading-[8px] tracking-[0.4px] uppercase text-[var(--color-text-tertiary)]">Next prayer</span>
            <span className="font-urbanist font-bold text-[15px] leading-[18px] text-[var(--color-text-primary)]">{next.label}</span>
            <span className="font-inter text-[6px] leading-[8px] text-[var(--color-text-secondary)]">Adhan {next.begins}{next.jamaah ? ` · Jama’ah ${next.jamaah}` : ''}</span>
          </div>
          <span
            className="shrink-0 size-[46px] rounded-full flex items-center justify-center"
            style={{ background: `conic-gradient(${colour} ${ring * 360}deg, var(--color-bg-brand-subtle) 0deg)` }}
          >
            <span className="size-[40px] rounded-full bg-[var(--color-bg-surface)] flex flex-col items-center justify-center">
              <span className="font-inter font-semibold text-[6.5px] leading-[8px] text-[var(--color-text-brand)]">{countdown(left)}</span>
              <span className="font-inter text-[5px] leading-[6px] text-[var(--color-text-tertiary)]">remaining</span>
            </span>
          </span>
        </div>

        <div className="flex-1 min-h-0 flex flex-col gap-[4px] px-[10px] pt-[8px] overflow-hidden">
          <div className="flex px-[8px] font-inter font-semibold text-[5.5px] leading-[8px] tracking-[0.3px] uppercase text-[var(--color-text-tertiary)]">
            <span className="flex-1">Prayer</span>
            <span className="w-[34px] text-right">Begins</span>
            <span className="w-[34px] text-right">Jama’ah</span>
          </div>
          {content.rows.map((r) => {
            const on = r.key === now;
            return (
              <div key={r.key} className={`flex items-center gap-[6px] px-[8px] py-[7px] rounded-[7px] ${on ? 'bg-[var(--color-bg-brand)] text-white' : 'bg-[var(--color-bg-surface)] text-[var(--color-text-primary)]'}`}>
                <MaskIcon src={ROW_ICON[r.key]} size={10} className={on ? 'text-white' : 'text-[var(--color-text-secondary)]'} />
                <span className="flex-1 min-w-0 flex items-center gap-[4px] font-inter text-[8px] leading-[10px]">
                  {r.label}
                  {on && <span className="px-[4px] rounded-full bg-white/20 font-semibold text-[5.5px] leading-[8px]">Now</span>}
                </span>
                <span className={`w-[34px] text-right font-inter text-[7px] leading-[10px] ${on ? 'text-white/85' : 'text-[var(--color-text-tertiary)]'}`}>{r.begins}</span>
                <span className="w-[34px] text-right font-inter font-semibold text-[8px] leading-[10px]">{r.jamaah || '–'}</span>
              </div>
            );
          })}
        </div>
      </PhoneFrame>
    </div>
  );
}
