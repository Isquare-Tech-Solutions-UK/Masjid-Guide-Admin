import MaskIcon from '@/components/ui/MaskIcon';

const ITEMS = [
  'The email and password of the masjid’s Stripe account, or a few minutes to create one',
  'The masjid’s charity number and bank details, if Stripe asks for them',
  'An owner of the masjid on Masjid Guide to press Connect',
];

/** Side card next to Connect with Stripe: what the owner needs before starting. */
export default function HaveTheseReady() {
  return (
    <section className="flex flex-col gap-[12px] p-[20px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
      <h2 className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">Have these ready</h2>
      <ul className="flex flex-col gap-[10px]">
        {ITEMS.map((item) => (
          <li key={item} className="flex items-start gap-[10px]">
            <span className="shrink-0 mt-[1px] size-[20px] rounded-full bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)] flex items-center justify-center">
              <MaskIcon src="/icons/ui/check.svg" size={12} />
            </span>
            <span className="font-inter text-[14px] leading-[20px] text-[var(--color-text-primary)]">{item}</span>
          </li>
        ))}
      </ul>
      <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">
        Stuck? Press Help at the top — a volunteer can do this with you on the phone.
      </p>
    </section>
  );
}
