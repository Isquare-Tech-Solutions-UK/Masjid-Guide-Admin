import { WebLinkButton } from '@/components/ui/WebButton';
import ProgressBar from '@/components/ui/ProgressBar';

export interface SetupStep {
  key: string;
  title: string;
  /** Shown while the step is still to do. */
  todo: string;
  /** Shown once it is done. */
  doneText?: string;
  done: boolean;
  href: string;
  action: string;
  doneAction?: string;
  /** The one step to do next gets the green button. */
  primary?: boolean;
  onAction?: () => void;
}

/** Figma 02.01 · Home — first run: "Set up your masjid" with five steps. */
export default function SetupChecklist({ steps }: { steps: SetupStep[] }) {
  const done = steps.filter((s) => s.done).length;
  return (
    <section className="flex-1 min-w-0 flex flex-col gap-[16px] p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
      <div className="flex flex-col gap-[2px]">
        <h2 className="font-urbanist font-semibold text-[20px] leading-[28px] text-[var(--color-text-primary)]">Set up your masjid</h2>
        <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">{done} of {steps.length} steps done</p>
      </div>
      <ProgressBar value={done} max={steps.length} label="Set-up progress" />
      <ol className="flex flex-col gap-[16px]">
        {steps.map((step) => (
          <li
            key={step.key}
            className={`flex flex-wrap sm:flex-nowrap items-center gap-[14px] p-[16px] rounded-[16px] ${step.done ? 'bg-[var(--color-bg-canvas)]' : 'bg-[var(--color-bg-surface)] border border-[var(--color-border-default)]'}`}
          >
            <span
              className={`size-[28px] shrink-0 rounded-full flex items-center justify-center ${step.done ? 'bg-[var(--color-bg-brand)]' : 'border-[1.5px] border-[var(--color-border-strong)] bg-white'}`}
              aria-hidden="true"
            >
              {step.done && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src="/icons/access/check-16.svg" alt="" width={16} height={16} />
              )}
            </span>
            <span className="flex-1 min-w-[200px] flex flex-col gap-[2px]">
              <span className={`font-inter font-medium text-[14px] leading-[20px] ${step.done ? 'text-[var(--color-text-secondary)]' : 'text-[var(--color-text-primary)]'}`}>
                {step.title}
                <span className="sr-only">{step.done ? ' (done)' : ' (to do)'}</span>
              </span>
              <span className="font-inter text-[13px] leading-[18px] text-[var(--color-text-tertiary)]">
                {step.done ? step.doneText ?? step.todo : step.todo}
              </span>
            </span>
            <span onClickCapture={step.onAction}>
              <WebLinkButton
                href={step.href}
                size="sm"
                variant={step.done ? 'ghost' : step.primary ? 'primary' : 'secondary'}
              >
                {step.done ? step.doneAction ?? 'Edit' : step.action}
              </WebLinkButton>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
