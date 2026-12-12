import MaskIcon from '@/components/ui/MaskIcon';
import WebButton from '@/components/ui/WebButton';
import OnboardingChip from './OnboardingChip';

interface AllSetCardProps {
  firstName: string;
  masjidName: string;
  donationsLater: boolean;
  onTour: () => void;
  onHome: () => void;
}

/** 13.07 · All set: what was checked, and anything left for later (it stays on the Home checklist). */
export default function AllSetCard({ firstName, masjidName, donationsLater, onTour, onHome }: AllSetCardProps) {
  const rows: { label: string; note?: string; chip: { label: string; tone: 'brand' | 'neutral' } }[] = [
    { label: 'Masjid details', chip: { label: 'Checked', tone: 'brand' } },
    { label: 'Prayer times', chip: { label: 'Checked', tone: 'brand' } },
    donationsLater
      ? { label: 'Donations', note: 'Add your Stripe keys any time in My Masjid → Donations & bank', chip: { label: 'Later', tone: 'neutral' } }
      : { label: 'Donations', chip: { label: 'Connected', tone: 'brand' } },
    { label: 'Application, Pages & Screens', chip: { label: 'Ready', tone: 'brand' } },
  ];
  return (
    <section className="w-full max-w-[760px] flex flex-col items-center gap-[24px] p-[20px] sm:p-[32px] rounded-[16px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] shadow-[0px_2px_10px_0px_rgba(13,26,20,0.06)]">
      <span className="size-[64px] rounded-full bg-[var(--color-bg-brand-subtle)] flex items-center justify-center text-[var(--color-text-brand)]">
        <MaskIcon src="/icons/ui/check.svg" size={32} />
      </span>
      <div className="w-full flex flex-col gap-[8px] text-center">
        <h1 className="font-urbanist font-bold text-[28px] leading-[34px] tracking-[-0.5px] text-[var(--color-text-primary)]">
          {firstName ? `You’re all set, ${firstName}` : 'You’re all set'}
        </h1>
        <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">
          {masjidName} is ready. Everything you publish now shows on your app, website and TV.
        </p>
      </div>
      <ul className="w-full rounded-[12px] border border-[var(--color-border-default)] overflow-hidden">
        {rows.map((r, i) => (
          <li key={r.label} className={`flex flex-wrap sm:flex-nowrap items-center gap-[12px] px-[16px] py-[12px] ${i < rows.length - 1 ? 'border-b border-[var(--color-border-default)]' : ''}`}>
            <span className="sm:w-[180px] shrink-0 font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">{r.label}</span>
            <span className="flex-1 min-w-0 font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)] sm:text-right">{r.note}</span>
            <OnboardingChip label={r.chip.label} tone={r.chip.tone} />
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap justify-center gap-[12px]">
        <WebButton variant="secondary" onClick={onTour}>Take a quick tour</WebButton>
        <WebButton onClick={onHome}>Go to Home</WebButton>
      </div>
    </section>
  );
}
