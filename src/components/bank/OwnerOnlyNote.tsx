import MaskIcon from '@/components/ui/MaskIcon';

/** Shown to admins who aren't owners: Stripe and bank changes are for owners only (MG-223). */
export default function OwnerOnlyNote({ what = 'connect or disconnect Stripe' }: { what?: string }) {
  return (
    <p className="flex items-center gap-[8px] font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">
      <MaskIcon src="/icons/line/info-circle.svg" size={16} className="shrink-0" />
      Only an owner of the masjid can {what}. You can see who the owners are in My account.
    </p>
  );
}
