import WebButton from '@/components/ui/WebButton';
import { ONBOARDING_STEPS, type OnboardingStepInfo } from '@/lib/onboarding';
import OnboardingCard from './OnboardingCard';
import IconTile from './IconTile';

interface WelcomeStepProps {
  firstName: string;
  masjidName: string;
  onSkip: () => void;
  onStart: () => void;
  steps?: readonly OnboardingStepInfo[];
}

/** 13.02 · Welcome: the 4 quick checks before the dashboard. */
export default function WelcomeStep({ firstName, masjidName, onSkip, onStart, steps = ONBOARDING_STEPS }: WelcomeStepProps) {
  return (
    <OnboardingCard
      eyebrow="Welcome to Masjid Guide"
      title={firstName ? `Assalamu alaikum, ${firstName}` : 'Assalamu alaikum'}
      intro={`Our team has set up ${masjidName} for you. Check 4 things before your community starts using it — it takes about 5 minutes.`}
      footerLeft={<p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">You can stop and come back any time.</p>}
      footerRight={
        <>
          <WebButton variant="ghost" onClick={onSkip}>Skip for now</WebButton>
          <WebButton onClick={onStart}>Let’s start</WebButton>
        </>
      }
    >
      <ul className="flex flex-col gap-[12px]">
        {steps.map((s) => (
          <li key={s.step} className="flex items-center gap-[16px] px-[16px] py-[12px] rounded-[12px] border border-[var(--color-border-default)]">
            <IconTile icon={s.icon} />
            <span className="flex-1 min-w-0 flex flex-col gap-[2px]">
              <span className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">{s.label}</span>
              <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{s.hint}</span>
            </span>
          </li>
        ))}
      </ul>
    </OnboardingCard>
  );
}
