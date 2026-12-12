import WebButton from '@/components/ui/WebButton';

/** What a step's card shows while its data loads, or when it couldn't. */
export default function StepLoading({ error, onRetry }: { error?: string; onRetry: () => void }) {
  if (error) {
    return (
      <div className="flex flex-col items-start gap-[12px] p-[16px] rounded-[12px] bg-[var(--color-bg-surface-subtle)]">
        <p role="alert" className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">{error}</p>
        <WebButton variant="secondary" size="sm" onClick={onRetry}>Try again</WebButton>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-[16px]" aria-busy="true" aria-label="Loading">
      {[76, 64, 64].map((h, i) => (
        <div key={i} className="rounded-[12px] bg-[var(--color-bg-surface-subtle)] animate-pulse" style={{ height: h }} />
      ))}
    </div>
  );
}
