import MaskIcon from '@/components/ui/MaskIcon';

/** The 44 × 44 brand-tinted square that holds a step's icon. */
export default function IconTile({ icon }: { icon: string }) {
  return (
    <span className="size-[44px] shrink-0 rounded-[12px] bg-[var(--color-bg-brand-subtle)] flex items-center justify-center text-[var(--color-text-primary)]">
      <MaskIcon src={icon} size={22} />
    </span>
  );
}
