import MaskIcon from '@/components/ui/MaskIcon';

interface StatCardProps {
  icon: string;
  label: string;
  value: string;
  /** Green figure before the note, e.g. "+18%". */
  delta?: string;
  note?: string;
}

/** Figma "Stat Card": icon well, label, big value, change against the previous period. */
export default function StatCard({ icon, label, value, delta, note }: StatCardProps) {
  return (
    <div className="flex-1 min-w-[220px] flex flex-col gap-[12px] p-[20px] rounded-[16px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
      <div className="flex items-center gap-[10px]">
        <span className="p-[8px] rounded-[12px] bg-[var(--color-bg-brand-subtle)] flex">
          <MaskIcon src={icon} size={20} className="text-[var(--color-text-brand)]" />
        </span>
        <p className="flex-1 font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">{label}</p>
      </div>
      <p className="font-urbanist font-bold text-[28px] leading-[36px] tracking-[-0.25px] text-[var(--color-text-primary)]">{value}</p>
      {(delta || note) && (
        <p className="flex flex-wrap items-center gap-[6px] text-[12px] leading-[16px]">
          {delta && <span className="font-urbanist font-semibold text-[var(--color-text-brand)]">{delta}</span>}
          {note && <span className="font-inter text-[var(--color-text-tertiary)]">{note}</span>}
        </p>
      )}
    </div>
  );
}
