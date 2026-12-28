import Switch from '@/components/ui/Switch';
import type { DonationOptions } from '@/types/settings';

type ToggleKey = 'coverFee' | 'anonymous' | 'recentDonors';

/** "1.5% + 20p": the rate checkout uses, from the API (MG-218, B7). */
export function feeText(o: Pick<DonationOptions, 'feePercent' | 'feeFixed'>): string {
  const pct = o.feePercent != null ? `${Number((Number(o.feePercent) * 100).toFixed(2))}%` : '1.5%';
  const fixed = o.feeFixed != null ? Number(o.feeFixed) : 0.2;
  return `${pct} + ${fixed < 1 ? `${Math.round(fixed * 100)}p` : `£${fixed.toFixed(2)}`}`;
}

const ROWS: { key: ToggleKey; title: string; note: (o: DonationOptions) => string }[] = [
  { key: 'coverFee', title: 'Let donors cover the processing fee', note: (o) => `Shown as an optional tick box at checkout (${feeText(o)} for UK cards).` },
  { key: 'anonymous', title: 'Allow anonymous donations', note: () => 'Donors can hide their name from the campaign page.' },
  { key: 'recentDonors', title: 'Show recent donors in the app', note: () => 'First name and initial only.' },
];

/** Figma 08.02 "Donation settings": each toggle saves as soon as it changes. */
export default function DonationOptionsCard({ options, onChange }: { options: DonationOptions; onChange: (key: ToggleKey, value: boolean) => void }) {
  return (
    <section className="flex flex-col gap-[4px] p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
      <h2 className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">Donation settings</h2>
      {ROWS.map((r) => (
        <div key={r.key} className="flex items-center gap-[16px] py-[14px] border-t border-[var(--color-border-default)]">
          <div className="flex-1 min-w-0 flex flex-col gap-[2px]">
            <p className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">{r.title}</p>
            <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-tertiary)]">{r.note(options)}</p>
          </div>
          <Switch checked={!!options[r.key]} onChange={(v) => onChange(r.key, v)} label={r.title} />
        </div>
      ))}
    </section>
  );
}
