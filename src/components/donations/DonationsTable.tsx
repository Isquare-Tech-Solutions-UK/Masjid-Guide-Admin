import type { Donation } from '@/types';
import StatusTag from '@/components/ui/StatusTag';
import { DONATION_TAG, methodLabel, moneyExact, whenGiven } from '@/lib/campaign-format';

const th = 'h-[44px] px-[16px] text-left font-inter font-semibold text-[12px] leading-[16px] tracking-[0.4px] uppercase text-[var(--color-text-tertiary)] bg-[var(--color-bg-surface-subtle)] whitespace-nowrap';
const td = 'h-[64px] px-[16px] border-b border-[var(--color-border-default)] align-middle font-inter text-[14px] leading-[20px] text-[var(--color-text-primary)]';

/** A campaign's donations, newest first (Figma 06.02). Anonymous donors are never named here either. */
export default function DonationsTable({ donations, now }: { donations: Donation[]; now: Date }) {
  return (
    <div className="relative w-full overflow-x-auto">
      <table className="w-full min-w-[880px] border-collapse">
        <thead>
          <tr>
            <th className={`${th} w-[34%]`}>Donor</th>
            <th className={`${th} text-right`}>Amount</th>
            <th className={th}>Fee covered</th>
            <th className={th}>Method</th>
            <th className={th}>Date</th>
            <th className={th}>Status</th>
          </tr>
        </thead>
        <tbody>
          {donations.map((d) => {
            const tag = DONATION_TAG[d.status] ?? DONATION_TAG.pending;
            const name = d.isAnonymous ? 'Anonymous' : d.donorName || 'No name given';
            return (
              <tr key={d.id} className="bg-[var(--color-bg-surface)]">
                <td className={td}>
                  <div className="flex flex-col gap-[2px]">
                    <span className="font-medium">{name}</span>
                    {d.isAnonymous && <span className="text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">Name hidden at donor’s request</span>}
                  </div>
                </td>
                <td className={`${td} text-right tabular-nums`}>{moneyExact(d.coverFee && d.totalCharged ? d.totalCharged : d.amount)}</td>
                <td className={td}>{d.coverFee ? 'Yes' : 'No'}</td>
                <td className={td}>{methodLabel(d.paymentMethod)}</td>
                <td className={`${td} whitespace-nowrap`}>{whenGiven(d.completedAt ?? d.createdAt, now)}</td>
                <td className={td}><StatusTag tone={tag.tone} label={tag.label} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
