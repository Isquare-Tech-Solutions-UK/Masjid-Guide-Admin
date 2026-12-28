interface DonationsChartProps {
  /** One total per day, oldest first; the last one is today. */
  days: { date: string; total: number }[];
  formatMoney: (n: number) => string;
}

function niceMax(max: number): number {
  if (max <= 0) return 100;
  const step = Math.pow(10, Math.floor(Math.log10(max)));
  const nice = [1, 2, 2.5, 4, 5, 10].map((m) => m * step).find((v) => v >= max);
  return nice ?? 10 * step;
}

/**
 * Daily donations for the last 30 days as bars (Figma "Bar chart"): today in
 * brand green, the other days in a lighter green, four gridlines.
 */
export default function DonationsChart({ days, formatMoney }: DonationsChartProps) {
  const max = niceMax(Math.max(0, ...days.map((d) => d.total)));
  const ticks = [4, 3, 2, 1, 0].map((i) => (max / 4) * i);

  return (
    <div className="flex flex-col gap-[16px]">
      <div className="flex gap-[8px] h-[200px]">
        <div className="flex flex-col justify-between py-[0px] text-right">
          {ticks.map((t) => (
            <span key={t} className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)] whitespace-nowrap">
              {formatMoney(t)}
            </span>
          ))}
        </div>
        <div className="relative flex-1 min-w-0">
          <div className="absolute inset-x-0 top-[8px] bottom-[8px] flex flex-col justify-between" aria-hidden="true">
            {ticks.map((t) => <div key={t} className="h-px bg-[var(--color-chart-grid)]" />)}
          </div>
          <div className="absolute inset-x-0 top-[8px] bottom-[8px] flex items-end justify-between gap-[2px] px-[4px]" role="img"
            aria-label={`Daily donations for the last ${days.length} days`}>
            {days.map((d, i) => {
              const today = i === days.length - 1;
              return (
                <div
                  key={d.date}
                  title={`${d.date}: ${formatMoney(d.total)}`}
                  className={`flex-1 max-w-[12px] rounded-t-[3px] ${today ? 'bg-[var(--color-chart-1)]' : 'bg-[var(--color-chart-4)]'}`}
                  style={{ height: `${(d.total / max) * 100}%` }}
                />
              );
            })}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-[16px]">
        <span className="flex items-center gap-[6px] font-inter text-[12px] leading-[16px] text-[var(--color-text-secondary)]">
          <span className="size-[10px] rounded-[2px] bg-[var(--color-chart-4)]" aria-hidden="true" />Last 30 days
        </span>
        <span className="flex items-center gap-[6px] font-inter text-[12px] leading-[16px] text-[var(--color-text-secondary)]">
          <span className="size-[10px] rounded-[2px] bg-[var(--color-chart-1)]" aria-hidden="true" />Today
        </span>
      </div>
    </div>
  );
}
