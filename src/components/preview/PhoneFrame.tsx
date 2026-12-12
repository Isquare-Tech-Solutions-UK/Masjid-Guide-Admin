import type { ReactNode } from 'react';
import MaskIcon from '@/components/ui/MaskIcon';
import MasjidClock from './MasjidClock';

export interface PreviewPush {
  title: string;
  body: string;
}

interface PhoneFrameProps {
  masjidName: string;
  /** Null when nothing is pushed (Mobile app is off). */
  push: PreviewPush | null;
  /** Shown when there is no push. */
  noPushNote?: string;
  /** The bottom tab that's open. */
  tab?: 'home' | 'updates' | 'donate' | 'settings';
  /** The top bar (time and island) on the brand colour, as the app's Home. */
  brandTop?: boolean;
  children: ReactNode;
}

const TABS = [
  { label: 'Home', icon: '/icons/line/home.svg' },
  { label: 'Calendar', icon: '/icons/line/calendar.svg' },
  { label: 'Donate', icon: '/icons/islamic/mosque-01.svg', main: true },
  { label: 'Updates', icon: '/icons/line/notification.svg' },
  { label: 'Settings', icon: '/icons/line/setting-2.svg' },
];

/** An iPhone showing the member app's Updates tab, with the push banner on top (the live previews in 04.03 and 05.02). */
export default function PhoneFrame({ masjidName, push, noPushNote = 'No notification: Mobile app is off', tab = 'updates', brandTop, children }: PhoneFrameProps) {
  return (
    <div className="mx-auto w-full max-w-[290px] rounded-[44px] bg-[#0d0d12] p-[8px] shadow-[0px_8px_24px_rgba(13,13,18,0.18)]" aria-label="Phone preview">
      <div className="relative flex flex-col rounded-[36px] bg-[var(--color-bg-canvas)] overflow-hidden aspect-[9/19]">
        <div className={`flex items-center justify-between px-[22px] pt-[12px] pb-[6px] ${brandTop ? 'bg-[var(--color-bg-brand)]' : ''}`}>
          <MasjidClock className={`font-inter font-semibold text-[12px] leading-[16px] ${brandTop ? 'text-white' : 'text-[var(--color-text-primary)]'}`} />
          <span className="absolute left-1/2 top-[8px] -translate-x-1/2 w-[86px] h-[24px] rounded-full bg-[#0d0d12]" aria-hidden="true" />
          <span className="w-[24px]" aria-hidden="true" />
        </div>

        {push ? (
          <div className="mx-[8px] mt-[4px] flex items-start gap-[8px] p-[8px] rounded-[14px] bg-white/95 shadow-[0px_4px_16px_rgba(13,13,18,0.12)]">
            <span className="shrink-0 size-[24px] rounded-[6px] bg-[var(--color-bg-brand)] text-[var(--color-text-on-brand)] flex items-center justify-center">
              <MaskIcon src="/icons/islamic/mosque-01.svg" size={14} />
            </span>
            <div className="flex-1 min-w-0 flex flex-col">
              <span className="flex justify-between font-inter text-[9px] leading-[12px] text-[var(--color-text-tertiary)]">
                <span className="truncate">{masjidName}</span>
                <span>now</span>
              </span>
              <span className="font-inter font-medium text-[10px] leading-[13px] text-[var(--color-text-primary)] line-clamp-2">{push.title}</span>
              <span className="font-inter text-[10px] leading-[13px] text-[var(--color-text-secondary)] line-clamp-2">{push.body}</span>
            </div>
          </div>
        ) : noPushNote ? (
          <p className="mx-[8px] mt-[4px] px-[8px] py-[6px] rounded-[10px] bg-[var(--color-bg-surface-subtle)] font-inter text-[10px] leading-[13px] text-[var(--color-text-tertiary)] text-center">
            {noPushNote}
          </p>
        ) : null}

        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">{children}</div>

        <div className="flex items-end justify-around px-[6px] pt-[6px] pb-[14px] bg-[var(--color-bg-surface)] border-t border-[var(--color-border-default)]">
          {TABS.map((t) => (
            <span key={t.label} className={`flex flex-col items-center gap-[2px] ${t.label.toLowerCase() === tab ? 'text-[var(--color-text-brand)]' : 'text-[var(--color-text-tertiary)]'}`}>
              {t.main ? (
                <span className="-mt-[18px] size-[34px] rounded-full bg-[var(--color-bg-brand)] text-[var(--color-text-on-brand)] flex items-center justify-center border-[3px] border-[var(--color-bg-surface)]">
                  <MaskIcon src={t.icon} size={16} />
                </span>
              ) : (
                <MaskIcon src={t.icon} size={14} />
              )}
              <span className={`font-inter text-[8px] leading-[10px] ${t.main ? 'text-[var(--color-text-brand)] font-medium' : ''}`}>{t.label}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
