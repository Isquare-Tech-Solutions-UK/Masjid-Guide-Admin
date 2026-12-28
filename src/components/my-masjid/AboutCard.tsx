import Card from '@/components/ui/Card';
import { MAX_ABOUT } from '@/lib/masjid-details';

/** The short welcome at the top of Masjid information, with a character count. */
export default function AboutCard({ about, error, onChange }: { about: string; error?: string; onChange: (v: string) => void }) {
  return (
    <Card title="About" subtitle="A short welcome shown at the top of Masjid information.">
      <div className="flex flex-col gap-[6px]">
        <textarea
          value={about}
          rows={4}
          aria-label="About"
          aria-invalid={error ? true : undefined}
          onChange={(e) => onChange(e.target.value)}
          className={`min-h-[96px] w-full px-[12px] py-[10px] rounded-[8px] bg-[var(--color-bg-surface)] font-inter text-[14px] leading-[20px] text-[var(--color-text-primary)] outline-none resize-y focus:border-[1.5px] ${error ? 'border border-[var(--color-border-danger)]' : 'border border-[var(--color-border-default)] focus:border-[var(--color-border-brand)]'}`}
        />
        <p className={`font-inter text-[12px] leading-[16px] ${error ? 'text-[var(--color-text-danger)]' : 'text-[var(--color-text-tertiary)]'}`}>
          {error ?? `${about.length} / ${MAX_ABOUT} characters`}
        </p>
      </div>
    </Card>
  );
}
