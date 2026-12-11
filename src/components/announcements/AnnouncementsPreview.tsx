import MaskIcon from '@/components/ui/MaskIcon';
import PhoneFrame, { type PreviewPush } from '@/components/preview/PhoneFrame';

export interface AnnouncementCard {
  key: string;
  title: string;
  message: string;
  when: string;
  important?: boolean;
  /** The one being written: shown first, outlined. */
  current?: boolean;
  /** "Today", "Earlier" */
  group: string;
}

interface AnnouncementsPreviewProps {
  masjidName: string;
  push: PreviewPush | null;
  cards: AnnouncementCard[];
}

/** The member app's Updates → Announcements list (Figma 05.02 preview). */
export default function AnnouncementsPreview({ masjidName, push, cards }: AnnouncementsPreviewProps) {
  return (
    <PhoneFrame masjidName={masjidName} push={push}>
      <div className="flex flex-col gap-[6px] px-[10px] pt-[12px] overflow-hidden">
        {cards.map((c, i) => (
          <div key={c.key} className="flex flex-col gap-[6px]">
            {(i === 0 || cards[i - 1].group !== c.group) && (
              <span className="font-inter font-semibold text-[8px] leading-[12px] tracking-[0.4px] uppercase text-[var(--color-text-tertiary)]">{c.group}</span>
            )}
            <div className={`flex items-start gap-[8px] p-[8px] rounded-[10px] bg-[var(--color-bg-surface)] ${c.current ? 'border border-[var(--color-border-brand)]' : ''}`}>
              <span
                className={`shrink-0 size-[22px] rounded-full flex items-center justify-center ${c.important ? 'bg-[var(--color-bg-danger-subtle)] text-[var(--color-text-danger)]' : 'bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)]'}`}
              >
                <MaskIcon src={c.important ? '/icons/line/danger.svg' : '/icons/line/notification.svg'} size={12} />
              </span>
              <div className="flex-1 min-w-0 flex flex-col gap-[2px]">
                <span className="flex items-start gap-[4px]">
                  <span className="flex-1 font-inter font-medium text-[10px] leading-[13px] text-[var(--color-text-primary)] line-clamp-1">{c.title || 'Title'}</span>
                  {c.current && <span className="mt-[3px] size-[5px] rounded-full bg-[var(--color-bg-brand)]" aria-hidden="true" />}
                </span>
                <span className="flex items-center gap-[4px] font-inter text-[8px] leading-[11px] text-[var(--color-text-tertiary)]">
                  {c.important && <span className="px-[4px] rounded-[3px] bg-[var(--color-bg-danger-subtle)] text-[var(--color-text-danger)] font-medium">Important</span>}
                  {c.when}
                </span>
                <span className="font-inter text-[9px] leading-[12px] text-[var(--color-text-secondary)] line-clamp-3 whitespace-pre-line">{c.message || 'Your message'}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </PhoneFrame>
  );
}
