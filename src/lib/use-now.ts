'use client';

import { useEffect, useState } from 'react';
import { masjidNow } from '@/lib/masjid-time';

/**
 * The masjid's clock now, refreshed every 20 seconds, for the previews' clock and countdown.
 * It is masjid time (MG-218, B3), so an admin abroad sees what the TV and website show.
 */
export function useNow(): Date {
  const [now, setNow] = useState(() => masjidNow());
  useEffect(() => {
    const t = setInterval(() => setNow(masjidNow()), 20000);
    return () => clearInterval(t);
  }, []);
  return now;
}

/** The same clock under the name the previews use for masjid time. */
export const useMasjidNow = useNow;
