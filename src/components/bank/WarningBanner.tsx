import MaskIcon from '@/components/ui/MaskIcon';

/** Figma "Banner", warning tone: one plain sentence across the page. */
export default function WarningBanner({ message }: { message: string }) {
  return (
    <div role="status" className="flex items-center gap-[10px] px-[16px] py-[12px] rounded-[12px] bg-[var(--color-bg-warning-subtle)] text-[var(--color-text-warning)]">
      <MaskIcon src="/icons/line/danger.svg" size={20} className="shrink-0" />
      <p className="flex-1 font-inter font-medium text-[12px] leading-[16px]">{message}</p>
    </div>
  );
}
