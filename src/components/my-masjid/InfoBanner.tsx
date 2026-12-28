import MaskIcon from '@/components/ui/MaskIcon';

/** Figma "Banner", info tone: one plain sentence. */
export default function InfoBanner({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-[10px] px-[16px] py-[12px] rounded-[12px] bg-[var(--color-bg-info-subtle)] text-[var(--color-text-info)]">
      <MaskIcon src="/icons/line/info-circle.svg" size={20} className="shrink-0" />
      <p className="flex-1 font-inter font-medium text-[12px] leading-[16px]">{message}</p>
    </div>
  );
}
