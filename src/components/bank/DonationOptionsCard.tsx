import Switch from '@/components/ui/Switch';
import type { DonationOptions } from '@/types/settings';

const ROWS: { key: keyof DonationOptions; title: string; note: string }[] = [
  { key: 'coverFee', title: 'Let donors cover the processing fee', note: 'Shown as an optional tick box at checkout (1.4% + 20p for UK cards).' },
  { key: 'anonymous', title: 'Allow anonymous donations', note: 'Donors can hide their name from the campaign page.' },
  { key: 'recentDonors', title: 'Show recent donors in the app', note: 'First name and initial only.' },
];

/** Figma 08.02 "Donation settings": each toggle saves as soon as it changes. */
export default function DonationOptionsCard({ options, onChange }: { options: DonationOptions; onChange: (key: keyof DonationOptions, value: boolean) => void }) {
  return (
    <section className="flex flex-col gap-[4px] p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
      <h2 className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">Donation settings</h2>
      {ROWS.map((r) => (
        <div key={r.key} className="flex items-center gap-[16px] py-[14px] border-t border-[var(--color-border-default)]">
          <div className="flex-1 min-w-0 flex flex-col gap-[2px]">
            <p className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">{r.title}</p>
            <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-tertiary)]">{r.note}</p>
          </div>
          <Switch checked={options[r.key]} onChange={(v) => onChange(r.key, v)} label={r.title} />
        </div>
      ))}
    </section>
  );
}
