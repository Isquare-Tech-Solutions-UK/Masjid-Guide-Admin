'use client';

import { useEffect, useState } from 'react';

/** The time now, refreshed every 20 seconds, for the previews' clock and countdown. */
export function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 20000);
    return () => clearInterval(t);
  }, []);
  return now;
}
