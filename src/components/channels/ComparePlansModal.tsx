'use client';

import { Fragment } from 'react';
import Modal from '@/components/ui/Modal';
import MaskIcon from '@/components/ui/MaskIcon';
import Badge from '@/components/ui/Badge';
import PlanBadge from '@/components/ui/PlanBadge';
import WebButton, { webButtonClass } from '@/components/ui/WebButton';
import { PLANS, PLAN_FEATURES, PLAN_LABEL, PLAN_PHONE, PLAN_PHONE_URL, PLAN_PRICES, type Plan, type PlanCell } from '@/lib/plans';
import { usePlanCatalogue } from '@/lib/plan-catalogue';

const COLUMNS = 'grid-cols-[minmax(200px,400px)_repeat(3,minmax(120px,1fr))]';

/** Compare plans (Figma 09.27): what Free, Starter and Pro include, with the masjid's own plan highlighted. */
export default function ComparePlansModal({ plan, onClose }: { plan: Plan; onClose: () => void }) {
  const catalogue = usePlanCatalogue();
  const mine = (p: Plan) => (p === plan ? 'bg-[var(--color-bg-brand-subtle)]' : '');

  return (
    <Modal isOpen onClose={onClose} className="max-w-[1120px] overflow-hidden !rounded-[20px] shadow-[0px_-4px_24px_0px_rgba(13,13,18,0.1)]">
      <div className="flex items-start gap-[16px] px-[32px] pt-[28px] pb-[20px]">
        <div className="flex-1 min-w-0 flex flex-col gap-[6px]">
          <div className="flex flex-wrap items-center gap-[10px]">
            <h2 className="font-urbanist font-semibold text-[24px] leading-[32px] text-[var(--color-text-primary)]">Compare plans</h2>
            <Badge label="Draft" tone="gold" />
          </div>
          <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">
            Everything your masjid gets on each plan. Plans and prices are a draft and may change before launch.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="shrink-0 size-[36px] flex items-center justify-center rounded-full text-[var(--color-icon-secondary)] hover:bg-[var(--color-bg-hover)] transition-colors"
        >
          <MaskIcon src="/icons/ui/close.svg" size={20} />
        </button>
      </div>

      <div className="overflow-x-auto">
        <div role="table" aria-label="What each plan includes" className="min-w-[760px]">
          <div role="row" className={`grid ${COLUMNS} px-[32px] border-b border-[var(--color-border-default)]`}>
            <div role="columnheader" className="flex flex-col justify-end gap-[6px] pb-[20px] pr-[16px]">
              <p className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">You’re on {PLAN_LABEL[plan]}</p>
              <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">Our team changes your plan for you — call us any time.</p>
            </div>
            {PLANS.map((p) => {
              const price = PLAN_PRICES[p];
              return (
                <div role="columnheader" key={p} className={`flex flex-col items-start gap-[8px] p-[20px] ${p === plan ? 'bg-[var(--color-bg-brand-subtle)] rounded-t-[14px]' : ''}`}>
                  <div className="flex items-center gap-[8px]">
                    <PlanBadge plan={p} />
                    {p === plan && <span className="font-inter font-semibold text-[12px] leading-[16px] text-[var(--color-text-brand)]">Your plan</span>}
                  </div>
                  <p className="font-urbanist font-bold text-[32px] leading-[38px] tracking-[-0.25px] text-[var(--color-text-primary)]">{price.price}</p>
                  <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-secondary)]">{price.per}</p>
                  <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-primary)]">{price.pitch}</p>
                  {price.note && <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{price.note}</p>}
                </div>
              );
            })}
          </div>

          <div className="px-[32px] pb-[16px]">
            {PLAN_FEATURES.map((group, gi) => (
              <Fragment key={group.title}>
                <div role="row" className={`grid ${COLUMNS}`}>
                  <div role="rowheader" className={`flex items-center gap-[10px] pb-[10px] ${gi === 0 ? 'pt-[20px]' : 'pt-[28px]'}`}>
                    <span className="size-[32px] shrink-0 rounded-[8px] bg-[var(--color-bg-brand-subtle)] flex items-center justify-center text-[var(--color-text-brand)]">
                      <MaskIcon src={group.icon} size={18} />
                    </span>
                    <span className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">{group.title}</span>
                  </div>
                  {PLANS.map((p) => <div key={p} role="cell" className={mine(p)} />)}
                </div>
                {group.rows.map((row) => (
                  <div role="row" key={row.label} className={`grid ${COLUMNS} border-t border-[var(--color-border-default)]`}>
                    <div role="rowheader" className="flex flex-col pl-[42px] pr-[16px] py-[12px]">
                      <span className="font-inter text-[13px] leading-[18px] text-[var(--color-text-primary)]">{row.label}</span>
                      {row.hint && <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{row.hint}</span>}
                    </div>
                    {PLANS.map((p) => (
                      <div role="cell" key={p} className={`flex items-center justify-center px-[8px] ${mine(p)}`}>
                        <Cell value={row.cell(catalogue[p])} />
                      </div>
                    ))}
                  </div>
                ))}
              </Fragment>
            ))}
            <div className={`grid ${COLUMNS} h-[16px]`} aria-hidden="true">
              <span />
              {PLANS.map((p) => <span key={p} className={p === plan ? 'bg-[var(--color-bg-brand-subtle)] rounded-b-[14px]' : ''} />)}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-[12px] px-[32px] py-[20px] border-t border-[var(--color-border-default)] bg-[var(--color-bg-surface-subtle)]">
        <div className="flex-[1_1_320px] min-w-0 flex flex-col gap-[2px]">
          <p className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">Want a different plan? Call us — our team changes it for you.</p>
          <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">Everything you’ve published stays when you change plan. We never take a cut of donations.</p>
        </div>
        <WebButton variant="ghost" onClick={onClose}>Close</WebButton>
        <a href={PLAN_PHONE_URL} className={webButtonClass({})} title={`Call ${PLAN_PHONE}`}>
          <MaskIcon src="/icons/line/call.svg" size={16} />
          Call us
        </a>
      </div>
    </Modal>
  );
}

function Cell({ value }: { value: PlanCell }) {
  if (value === true) {
    return (
      <>
        <MaskIcon src="/icons/ui/check.svg" size={20} className="text-[var(--color-text-brand)]" />
        <span className="sr-only">Included</span>
      </>
    );
  }
  if (value === false) {
    return (
      <>
        <span aria-hidden="true" className="font-inter text-[14px] leading-[20px] text-[var(--color-text-tertiary)]">—</span>
        <span className="sr-only">Not included</span>
      </>
    );
  }
  return <span className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)] text-center">{value}</span>;
}
