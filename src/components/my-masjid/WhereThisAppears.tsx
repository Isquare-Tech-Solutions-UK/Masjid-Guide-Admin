import Badge from '@/components/ui/Badge';
import MaskIcon from '@/components/ui/MaskIcon';

const CHANNELS = [
  { label: 'Mobile app', icon: '/icons/access/mobile.svg' },
  { label: 'Website', icon: '/icons/access/global.svg' },
  { label: 'Masjid TV', icon: '/icons/access/monitor-mobile.svg' },
];

/** Side card on My Masjid details: every channel shows these details. */
export default function WhereThisAppears() {
  return (
    <section className="flex flex-col gap-[12px] p-[20px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
      <h2 className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">Where this appears</h2>
      {CHANNELS.map((c) => (
        <div key={c.label} className="flex items-center gap-[8px]">
          <span className="inline-flex items-center gap-[6px] px-[10px] py-[3px] rounded-full bg-[var(--color-bg-surface-subtle)] border border-[var(--color-border-default)] text-[var(--color-text-secondary)]">
            <MaskIcon src={c.icon} size={14} className="shrink-0" />
            <span className="font-inter text-[12px] leading-[16px] whitespace-nowrap">{c.label}</span>
          </span>
          <span className="flex-1" />
          <Badge label="Live" />
        </div>
      ))}
    </section>
  );
}
