'use client';

import { useEffect, useState } from 'react';

/** After 20 seconds of loading, a quiet note to check the connection (Figma 12.08). No spinners. */
export default function SlowLoadingNote({ loading, after = 20_000 }: { loading: boolean; after?: number }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!loading) return;
    const t = setTimeout(() => setSlow(true), after);
    return () => {
      clearTimeout(t);
      setSlow(false);
    };
  }, [loading, after]);
  if (!loading || !slow) return null;
  return (
    <p role="status" className="px-[16px] py-[10px] rounded-[12px] bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">
      Still loading… if this takes more than 20 seconds, check your internet.
    </p>
  );
}
