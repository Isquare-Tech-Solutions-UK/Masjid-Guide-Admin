'use client';

import { useSyncExternalStore } from 'react';

/** Every masjid on Masjid Guide is in the UK for now; their times are UK times. */
export const MASJID_TIME_ZONE = 'Europe/London';

const format = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: MASJID_TIME_ZONE });

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 15_000);
  return () => clearInterval(timer);
}

/** The masjid's time now, "HH:MM". Empty on the server, so the first paint never disagrees with the browser. */
export function useMasjidTime(): string {
  return useSyncExternalStore(subscribe, () => format.format(new Date()), () => '');
}

/** The status-bar clock in the phone previews: the masjid's current time, not a fixed one. */
export default function MasjidClock({ className }: { className?: string }) {
  const time = useMasjidTime();
  return (
    <span className={className} suppressHydrationWarning>
      {time}
    </span>
  );
}
