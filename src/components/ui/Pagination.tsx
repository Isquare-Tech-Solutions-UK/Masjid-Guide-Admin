interface PaginationProps {
  /** 0-based */
  page: number;
  totalPages: number;
  totalElements: number;
  size: number;
  /** "events", "announcements" …: the plural. One item drops the final "s" unless `singular` is given. */
  noun: string;
  singular?: string;
  onChange: (page: number) => void;
}

const cell =
  'size-[32px] flex items-center justify-center rounded-[8px] font-inter font-medium text-[13px] leading-[18px] transition-colors';
const idle = `${cell} border border-[var(--color-border-default)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-hover)] disabled:opacity-40 disabled:hover:bg-transparent`;

/** The pages to show: all when there are few, otherwise the ends and the neighbours of the current page. */
function pageList(page: number, total: number): (number | 'gap')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i);
  const keep = new Set([0, total - 1, page - 1, page, page + 1].filter((p) => p >= 0 && p < total));
  const out: (number | 'gap')[] = [];
  [...keep].sort((a, b) => a - b).forEach((p, i, arr) => {
    if (i > 0 && p - arr[i - 1] > 1) out.push('gap');
    out.push(p);
  });
  return out;
}

/** Figma "Pagination": sits under every table. */
export default function Pagination({ page, totalPages, totalElements, size, noun, singular, onChange }: PaginationProps) {
  const word = totalElements === 1 ? (singular ?? noun.replace(/s$/, '')) : noun;
  const from = totalElements === 0 ? 0 : page * size + 1;
  const to = Math.min(totalElements, (page + 1) * size);
  return (
    <div className="flex flex-wrap items-center gap-[8px] px-[16px] py-[12px] bg-[var(--color-bg-surface)]">
      <p className="flex-1 min-w-[160px] font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">
        {totalElements === 1 ? `Showing 1 ${word}` : `Showing ${from}–${to} of ${totalElements} ${word}`}
      </p>
      {totalPages > 1 && (
        <nav aria-label="Pages" className="flex items-center gap-[8px]">
          <button type="button" className={idle} disabled={page === 0} onClick={() => onChange(page - 1)} aria-label="Previous page">‹</button>
          {pageList(page, totalPages).map((p, i) =>
            p === 'gap' ? (
              <span key={`gap-${i}`} className="px-[2px] text-[var(--color-text-tertiary)]">…</span>
            ) : (
              <button
                key={p}
                type="button"
                aria-current={p === page ? 'page' : undefined}
                onClick={() => onChange(p)}
                className={p === page ? `${cell} bg-[var(--color-bg-brand)] text-[var(--color-text-on-brand)]` : idle}
              >
                {p + 1}
              </button>
            )
          )}
          <button type="button" className={idle} disabled={page >= totalPages - 1} onClick={() => onChange(page + 1)} aria-label="Next page">›</button>
        </nav>
      )}
    </div>
  );
}
