import MaskIcon from '@/components/ui/MaskIcon';
import StatusTag from '@/components/ui/StatusTag';
import WebButton from '@/components/ui/WebButton';
import { PAYMENT_METHODS, keysSummary } from '@/lib/stripe-keys';
import type { StripeSettingsResponse } from '@/types/settings';

/** Figma 08.02: Stripe is connected, with who changed the keys last and the two actions. */
export default function StripeStatusCard({ status, onUpdate, onRemove }: { status: StripeSettingsResponse; onUpdate: () => void; onRemove: () => void }) {
  return (
    <section className="flex flex-wrap items-center gap-[16px] p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
      <span className="shrink-0 p-[12px] rounded-[12px] bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)]">
        <MaskIcon src="/icons/line/card.svg" size={24} />
      </span>
      <div className="flex-1 min-w-[240px] flex flex-col gap-[4px]">
        <div className="flex items-center gap-[8px]">
          <h2 className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">Stripe</h2>
          <StatusTag tone="live" label="Active" />
        </div>
        <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">
          {keysSummary(status.keyMode, status.keysUpdatedAt, status.keysUpdatedBy)} · {PAYMENT_METHODS}
        </p>
        {!status.webhookConfigured && (
          <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-warning)]">
            No webhook signing secret yet, so finished donations can’t be confirmed. Add it with Update keys.
          </p>
        )}
      </div>
      <div className="flex items-center gap-[12px]">
        <WebButton variant="secondary" onClick={onUpdate}>Update keys</WebButton>
        <WebButton variant="secondary" onClick={onRemove}>Remove keys</WebButton>
      </div>
    </section>
  );
}
