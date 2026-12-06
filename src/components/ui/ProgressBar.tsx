/** 8-high track; fill = value ÷ max, capped at 100% (Figma "Progress Bar"). */
export default function ProgressBar({ value, max, label }: { value: number; max: number; label?: string }) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
      className="h-[8px] w-full rounded-full bg-[var(--color-bg-brand-muted)] overflow-hidden"
    >
      <div className="h-full rounded-full bg-[var(--color-bg-brand)]" style={{ width: `${pct}%` }} />
    </div>
  );
}
