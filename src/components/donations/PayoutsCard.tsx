import { money } from '@/lib/campaign-format';

interface PayoutsCardProps {
  raised: number;
  feeCoveredPercent: number | null | undefined;
}

/**
 * Where the money goes (Figma 06.05 Payouts). Payout dates and the bank live in the
 * masjid's own Stripe account, so this links there rather than copying them.
 */
export default function PayoutsCard({ raised, feeCoveredPercent }: PayoutsCardProps) {
  const row = 'flex items-center justify-between gap-[12px] font-inter text-[14px] leading-[20px]';
  return (
    <div className="flex flex-col gap-[12px] p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
      <p className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">Payouts</p>
      <p className={row}>
        <span className="text-[var(--color-text-secondary)]">Raised (successful gifts)</span>
        <span className="font-medium text-[var(--color-text-primary)]">{money(raised)}</span>
      </p>
      <p className={row}>
        <span className="text-[var(--color-text-secondary)]">Fees covered by donors</span>
        <span className="font-medium text-[var(--color-text-primary)]">{feeCoveredPercent != null ? `${feeCoveredPercent}% of gifts` : '—'}</span>
      </p>
      <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">
        Stripe sends funds straight to the masjid’s bank account.{' '}
        <a href="https://dashboard.stripe.com/payouts" target="_blank" rel="noreferrer" className="font-medium text-[var(--color-text-brand)] hover:underline">
          See payouts in Stripe
        </a>
      </p>
    </div>
  );
}
