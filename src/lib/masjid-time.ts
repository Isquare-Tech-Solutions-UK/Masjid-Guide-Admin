/**
 * Times in the masjid's own time zone (MG-218, B3), whoever is looking and wherever they are.
 *
 * The API sends two kinds of date-time:
 * - wall-clock times with no zone ("2026-12-12T19:30:00"): an event's start, a scheduled send.
 *   They are already masjid time and are shown as they are.
 * - moments with a zone ("2026-12-12T10:00:00Z"): created, updated, sent, last seen.
 *   They are turned into masjid time here before they're shown.
 *
 * Either way the result is a Date whose local fields (getHours(), toLocaleString() with no
 * timeZone...) read as masjid time, so the existing formatters keep working.
 */

const DEFAULT_ZONE = 'Europe/London';
let zone = DEFAULT_ZONE;

/** Called with the signed-in masjid's zone (from the login). */
export function setMasjidZone(next: string | null | undefined): void {
  zone = next && isZone(next) ? next : DEFAULT_ZONE;
}

export function masjidZone(): string {
  return zone;
}

/** "UK time", or e.g. "Dublin time" for another zone: put it beside a time so nobody reads it as theirs. */
export function zoneLabel(): string {
  if (zone === DEFAULT_ZONE) return 'UK time';
  const city = zone.split('/').pop() ?? zone;
  return `${city.replace(/_/g, ' ')} time`;
}

const HAS_ZONE = /(?:[zZ]|[+-]\d{2}:?\d{2})$/;

/** The moment `instant` as a wall-clock Date in the masjid's zone. */
export function toMasjidWallClock(instant: Date): Date {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  }).formatToParts(instant);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return new Date(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
}

/** The masjid's clock now, for previews, countdowns and "has this time passed?". */
export function masjidNow(): Date {
  return toMasjidWallClock(new Date());
}

/** True when the API value is a moment (has a zone) rather than a wall-clock time. */
export function hasZone(iso: string): boolean {
  return HAS_ZONE.test(iso.trim());
}

/** Any API date-time as masjid wall-clock time (see the top of this file). */
export function parseServerTime(iso: string): Date {
  const value = iso.trim();
  if (hasZone(value)) return toMasjidWallClock(new Date(value));
  const [d, t = '00:00'] = value.split('T');
  const [y, m, day] = d.split('-').map(Number);
  const [h, min, s] = t.split(':').map((x) => Number.parseFloat(x));
  return new Date(y, m - 1, day, h || 0, min || 0, Math.floor(s || 0));
}

function isZone(name: string): boolean {
  try {
    new Intl.DateTimeFormat('en-GB', { timeZone: name });
    return true;
  } catch {
    return false;
  }
}
