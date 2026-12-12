import { Fragment } from 'react';
import MaskIcon from '@/components/ui/MaskIcon';
import { ONBOARDING_STEPS, type OnboardingStepInfo } from '@/lib/onboarding';

type StepState = 'done' | 'current' | 'upcoming';

/** Figma "Onboarding Step": Done = green tick, Current = green ring, Upcoming = grey. */
function OnboardingStep({ number, label, state }: { number: number; label: string; state: StepState }) {
  return (
    <li className="flex items-center gap-[10px] shrink-0" aria-current={state === 'current' ? 'step' : undefined}>
      <span
        className={`size-[28px] shrink-0 rounded-full flex items-center justify-center font-inter font-medium text-[13px] leading-[18px] ${
          state === 'done'
            ? 'bg-[var(--color-bg-brand)] text-white'
            : state === 'current'
              ? 'bg-[var(--color-bg-brand-subtle)] border-2 border-[var(--color-border-brand)] text-[var(--color-text-brand)]'
              : 'bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] text-[var(--color-text-tertiary)]'
        }`}
      >
        {state === 'done' ? <MaskIcon src="/icons/ui/check.svg" size={16} /> : number}
      </span>
      <span
        className={`font-inter font-medium text-[14px] leading-[20px] whitespace-nowrap ${state === 'upcoming' ? 'text-[var(--color-text-tertiary)]' : 'text-[var(--color-text-primary)]'}`}
      >
        {label}
        <span className="sr-only">{state === 'done' ? ' (done)' : state === 'current' ? ' (current step)' : ''}</span>
      </span>
    </li>
  );
}

/** The 4-step indicator above the card (13.03–13.07). `current` past the last step shows them all done. */
export default function OnboardingSteps({ current, steps = ONBOARDING_STEPS }: { current: number; steps?: readonly OnboardingStepInfo[] }) {
  return (
    <ol aria-label="Set-up steps" className="flex flex-wrap items-center justify-center gap-[16px]">
      {steps.map((s, i) => (
        <Fragment key={s.step}>
          {i > 0 && (
            <li aria-hidden="true" className={`h-[2px] w-[40px] shrink-0 rounded-[1px] ${s.step <= current ? 'bg-[var(--color-bg-brand)]' : 'bg-[var(--color-border-default)]'}`} />
          )}
          <OnboardingStep
            number={s.step}
            label={s.label}
            state={s.step < current ? 'done' : s.step === current ? 'current' : 'upcoming'}
          />
        </Fragment>
      ))}
    </ol>
  );
}
