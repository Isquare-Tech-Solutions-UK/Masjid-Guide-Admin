import MaskIcon from '@/components/ui/MaskIcon';
import StatusTag from '@/components/ui/StatusTag';
import WebButton, { webButtonClass } from '@/components/ui/WebButton';
import { PAYMENT_METHODS, STRIPE_DASHBOARD_URL, connectionSummary } from '@/lib/stripe-connect';
import type { StripeSettingsResponse } from '@/types/settings';
import OwnerOnlyNote from './OwnerOnlyNote';

/** Figma 08.02, Stripe Connect (MG-223): the connected account, who connected it, and the actions. */
export default function StripeStatusCard({ status, onDisconnect }: { status: StripeSettingsResponse; onDisconnect: () => void }) {
  const ready = status.chargesEnabled;
  return (
    <section className="flex flex-col gap-[12px] p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
      <div className="flex flex-wrap items-center gap-[16px]">
        <span className="shrink-0 p-[12px] rounded-[12px] bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)]">
          <MaskIcon src="/icons/line/card.svg" size={24} />
        </span>
        <div className="flex-1 min-w-[240px] flex flex-col gap-[4px]">
          <div className="flex flex-wrap items-center gap-[8px]">
            <h2 className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">
              Stripe{status.accountName ? ` · ${status.accountName}` : ''}
            </h2>
            <StatusTag tone={ready ? 'live' : 'draft'} label={ready ? 'Active' : 'Needs details'} />
          </div>
          <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">
            {connectionSummary(status.keyMode, status.keysUpdatedAt, status.keysUpdatedBy)} · {PAYMENT_METHODS}
          </p>
          {!ready && (
            <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-warning)]">
              Stripe needs a few more details before it can take donations. Finish them in your Stripe dashboard.
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-[12px]">
          <a href={STRIPE_DASHBOARD_URL} target="_blank" rel="noopener noreferrer" className={webButtonClass({ variant: 'secondary' })}>
            Open Stripe ↗
          </a>
          {status.canManage && <WebButton variant="secondary" onClick={onDisconnect}>Disconnect</WebButton>}
        </div>
      </div>
      {!status.canManage && <OwnerOnlyNote />}
    </section>
  );
}
