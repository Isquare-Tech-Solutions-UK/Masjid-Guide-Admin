import StatusTag from '@/components/ui/StatusTag';

interface ComingUpItemProps {
  day: string;
  month: string;
  title: string;
  when: string;
  ongoing: boolean;
  onClick?: () => void;
}

/** A row of the Coming up card: date tile, title and time, status. */
export default function ComingUpItem({ day, month, title, when, ongoing, onClick }: ComingUpItemProps) {
  return (
    <button type="button" onClick={onClick} className="flex items-center gap-[12px] py-[8px] w-full text-left rounded-[12px] hover:bg-[var(--color-bg-hover)]">
      <span className="w-[48px] h-[52px] shrink-0 rounded-[12px] bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)] flex flex-col items-center justify-center">
        <span className="font-urbanist font-semibold text-[18px] leading-[24px]">{day}</span>
        <span className="font-urbanist font-bold text-[11px] leading-[14px] tracking-[0.8px] uppercase">{month}</span>
      </span>
      <span className="flex-1 min-w-0 flex flex-col gap-[4px]">
        <span className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)] truncate">{title}</span>
        <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{when}</span>
      </span>
      <StatusTag tone={ongoing ? 'ongoing' : 'upcoming'} label={ongoing ? 'Ongoing' : 'Upcoming'} />
    </button>
  );
}
