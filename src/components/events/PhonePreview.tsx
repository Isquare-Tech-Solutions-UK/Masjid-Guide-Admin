import PhoneFrame from '@/components/preview/PhoneFrame';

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

/** An iPhone showing the member app's Updates → Events list with the push on top (Figma 04.03). */
export default function PhonePreview({ masjidName, push, types, cards }: PhonePreviewProps) {
  return (
    <PhoneFrame masjidName={masjidName} push={push}>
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

    </PhoneFrame>
  );
}
