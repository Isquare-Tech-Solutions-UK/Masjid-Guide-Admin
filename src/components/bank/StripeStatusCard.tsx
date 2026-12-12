import MaskIcon from '@/components/ui/MaskIcon';
import StatusTag from '@/components/ui/StatusTag';
import WebButton from '@/components/ui/WebButton';
import { PAYMENT_METHODS, keysSummary } from '@/lib/stripe-keys';
import type { StripeSettingsResponse } from '@/types/settings';
import OwnerOnlyNote from './OwnerOnlyNote';

/**
 * Figma 08.02: Stripe is set up, with who changed the keys last and the two
 * actions. Only owners update or remove the keys; other admins see a note.
 */
export default function StripeStatusCard({ status, onUpdate, onRemove }: { status: StripeSettingsResponse; onUpdate: () => void; onRemove: () => void }) {
  const canManage = status.canManage !== false;
  return (
    <section className="flex flex-col gap-[12px] p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
      <div className="flex flex-wrap items-center gap-[16px]">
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
          {status.method === 'connect' ? (
            <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-secondary)]">
              Connected with Stripe{status.accountName ? ` · ${status.accountName}` : ''}. Add the masjid’s own keys with Update keys to manage it here.
            </p>
          ) : !status.webhookConfigured && (
            <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-warning)]">
              No webhook signing secret yet, so finished donations can’t be confirmed. Add it with Update keys.
            </p>
          )}
        </div>
        {canManage && (
          <div className="flex items-center gap-[12px]">
            <WebButton variant="secondary" onClick={onUpdate}>Update keys</WebButton>
            <WebButton variant="secondary" onClick={onRemove}>Remove keys</WebButton>
          </div>
        )}
      </div>
      {!canManage && <OwnerOnlyNote what="update or remove the Stripe keys" />}
    </section>
  );
}
