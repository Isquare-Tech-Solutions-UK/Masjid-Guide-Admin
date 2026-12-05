import MaskIcon from '@/components/ui/MaskIcon';

export interface PreviewCard {
  key: string;
  day: string;
  month: string;
  type?: string | null;
  title: string;
  meta: string;
  /** The event being edited: outlined and dark day tile. */
  current?: boolean;
  /** "This week", "Next week" … shown above the first card of each group. */
  group: string;
}

interface PhonePreviewProps {
  masjidName: string;
  /** Null when the event sends no push (Mobile app is off). */
  push: { title: string; body: string } | null;
  types: string[];
  cards: PreviewCard[];
}

const TABS = [
  { label: 'Home', icon: '/icons/nav/home.svg' },
  { label: 'Calendar', icon: '/icons/ui/calendar.svg' },
  { label: 'Donate', icon: '/icons/nav/mosque.svg', main: true },
  { label: 'Updates', icon: '/icons/nav/notification.svg', on: true },
  { label: 'Settings', icon: '/icons/events/setting.svg' },
];

/** An iPhone showing the member app's Updates → Events list with the push on top (Figma 04.03). */
export default function PhonePreview({ masjidName, push, types, cards }: PhonePreviewProps) {
  return (
    <div className="mx-auto w-full max-w-[290px] rounded-[44px] bg-[#0d0d12] p-[8px] shadow-[0px_8px_24px_rgba(13,13,18,0.18)]" aria-label="Phone preview">
      <div className="relative flex flex-col rounded-[36px] bg-[var(--color-bg-canvas)] overflow-hidden aspect-[9/19]">
        <div className="flex items-center justify-between px-[22px] pt-[12px] pb-[6px]">
          <span className="font-inter font-semibold text-[12px] leading-[16px] text-[var(--color-text-primary)]">17:45</span>
          <span className="absolute left-1/2 top-[8px] -translate-x-1/2 w-[86px] h-[24px] rounded-full bg-[#0d0d12]" aria-hidden="true" />
          <span className="w-[24px]" aria-hidden="true" />
        </div>

        {push ? (
          <div className="mx-[8px] mt-[4px] flex items-start gap-[8px] p-[8px] rounded-[14px] bg-white/95 shadow-[0px_4px_16px_rgba(13,13,18,0.12)]">
            <span className="shrink-0 size-[24px] rounded-[6px] bg-[var(--color-bg-brand)] text-[var(--color-text-on-brand)] flex items-center justify-center">
              <MaskIcon src="/icons/nav/mosque.svg" size={14} />
            </span>
            <div className="flex-1 min-w-0 flex flex-col">
              <span className="flex justify-between font-inter text-[9px] leading-[12px] text-[var(--color-text-tertiary)]">
                <span className="truncate">{masjidName}</span>
                <span>now</span>
              </span>
              <span className="font-inter font-medium text-[10px] leading-[13px] text-[var(--color-text-primary)] line-clamp-2">{push.title}</span>
              <span className="font-inter text-[10px] leading-[13px] text-[var(--color-text-secondary)] truncate">{push.body}</span>
            </div>
          </div>
        ) : (
          <p className="mx-[8px] mt-[4px] px-[8px] py-[6px] rounded-[10px] bg-[var(--color-bg-surface-subtle)] font-inter text-[10px] leading-[13px] text-[var(--color-text-tertiary)] text-center">
            No notification: Mobile app is off
          </p>
        )}

        <div className="flex gap-[4px] px-[10px] pt-[12px] pb-[8px] overflow-hidden">
          {['All', ...types].slice(0, 6).map((t, i) => (
            <span
              key={t}
              className={`shrink-0 px-[10px] py-[4px] rounded-full font-inter text-[9px] leading-[12px] ${i === 0 ? 'bg-[var(--color-bg-brand)] text-[var(--color-text-on-brand)]' : 'bg-[var(--color-bg-surface)] text-[var(--color-text-secondary)]'}`}
            >
              {t}
            </span>
          ))}
        </div>

        <div className="flex-1 min-h-0 flex flex-col gap-[6px] px-[10px] overflow-hidden">
          {cards.map((c, i) => (
            <div key={c.key} className="flex flex-col gap-[6px]">
              {(i === 0 || cards[i - 1].group !== c.group) && (
                <span className="font-inter font-semibold text-[8px] leading-[12px] tracking-[0.4px] uppercase text-[var(--color-text-tertiary)]">{c.group}</span>
              )}
              <div className={`flex items-center gap-[8px] p-[8px] rounded-[10px] bg-[var(--color-bg-surface)] ${c.current ? 'border border-[var(--color-border-brand)]' : ''}`}>
                <span
                  className={`shrink-0 w-[32px] py-[4px] rounded-[6px] flex flex-col items-center ${c.current ? 'bg-[var(--color-bg-brand)] text-[var(--color-text-on-brand)]' : 'bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)]'}`}
                >
                  <span className="font-urbanist font-bold text-[13px] leading-[16px]">{c.day}</span>
                  <span className="font-inter font-semibold text-[7px] leading-[10px] uppercase">{c.month}</span>
                </span>
                <div className="flex-1 min-w-0 flex flex-col gap-[1px]">
                  {c.type && <span className="font-inter font-semibold text-[7px] leading-[10px] uppercase text-[var(--color-text-brand)]">● {c.type}</span>}
                  <span className="font-inter font-medium text-[10px] leading-[13px] text-[var(--color-text-primary)] line-clamp-2">{c.title || 'Event title'}</span>
                  <span className="font-inter text-[8px] leading-[11px] text-[var(--color-text-tertiary)] truncate">{c.meta}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-end justify-around px-[6px] pt-[6px] pb-[14px] bg-[var(--color-bg-surface)] border-t border-[var(--color-border-default)]">
          {TABS.map((t) => (
            <span key={t.label} className={`flex flex-col items-center gap-[2px] ${t.on ? 'text-[var(--color-text-brand)]' : 'text-[var(--color-text-tertiary)]'}`}>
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
