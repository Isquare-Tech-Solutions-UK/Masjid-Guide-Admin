import { isUkPhone, isUkPostcode, PHONE_MESSAGE, POSTCODE_MESSAGE } from './uk-formats';
import type { MasjidFacilities, MasjidServices, MasjidSettingsResponse, UpdateMasjidSettingsRequest } from '@/types/settings';

export const MAX_NAME = 24;
export const MAX_ABOUT = 600;
/** Most services or facilities a masjid can add of its own, and the longest name (the server's limits). */
export const MAX_OWN = 12;
export const MAX_OWN_LENGTH = 40;
export const MIN_LOGO = 1024;
export const MAX_LOGO_BYTES = 5 * 1024 * 1024;

type ServiceKey = Exclude<keyof MasjidServices, 'other'>;
type FacilityKey = Exclude<keyof MasjidFacilities, 'other'>;

/** The services in the design, in its order, with the server's field for each. */
export const SERVICES: readonly { key: ServiceKey; label: string }[] = [
  { key: 'marriageService', label: 'Nikah' },
  { key: 'hallRental', label: 'Hall hire' },
  { key: 'iftarProgram', label: 'Iftar' },
  { key: 'counseling', label: 'Counselling' },
  { key: 'newMuslimSupport', label: 'New Muslim support' },
  { key: 'funeralService', label: 'Funeral support' },
  { key: 'hifzClasses', label: 'Hifz classes' },
];

export const FACILITIES: readonly { key: FacilityKey; label: string }[] = [
  { key: 'parking', label: 'Parking' },
  { key: 'wuduFacilities', label: 'Wudu area' },
  { key: 'womensArea', label: 'Sisters’ hall' },
  { key: 'shoeRacks', label: 'Shoe racks' },
  { key: 'washroom', label: 'Toilets' },
  { key: 'stepFreeAccess', label: 'Step-free access' },
  { key: 'library', label: 'Library' },
];

/** What the My Masjid details form edits, as strings so inputs stay controlled. */
export interface MasjidDetailsForm {
  name: string;
  organisation: string;
  phone: string;
  email: string;
  website: string;
  address: string;
  town: string;
  postcode: string;
  about: string;
  services: Record<ServiceKey, boolean>;
  ownServices: string[];
  facilities: Record<FacilityKey, boolean>;
  ownFacilities: string[];
  mainHall: string;
  sistersHall: string;
}

function flags<K extends string>(choices: readonly { key: K }[], from: Partial<Record<K, boolean | undefined>> | null | undefined) {
  return Object.fromEntries(choices.map((c) => [c.key, from?.[c.key] === true])) as Record<K, boolean>;
}

export function formOf(s: MasjidSettingsResponse): MasjidDetailsForm {
  return {
    name: s.name ?? '',
    organisation: s.organisation ?? '',
    phone: s.contact?.phone ?? '',
    email: s.contact?.email ?? '',
    website: s.contact?.website ?? '',
    address: s.address?.line1 ?? '',
    town: s.address?.city ?? '',
    postcode: s.address?.postcode ?? '',
    about: s.about ?? '',
    services: flags(SERVICES, s.services),
    ownServices: s.services?.other ?? [],
    facilities: flags(FACILITIES, s.facilities),
    ownFacilities: s.facilities?.other ?? [],
    mainHall: s.capacity?.mens?.toString() ?? '',
    sistersHall: s.capacity?.womens?.toString() ?? '',
  };
}

const orNull = (v: string) => (v.trim() ? v.trim() : null);
const count = (v: string) => (v.trim() === '' ? null : Number(v));

/**
 * The save request. Fields this screen doesn't show (address line 2, country)
 * keep what the server has. The location is the postcode's, when it was looked up.
 */
export function requestOf(
  f: MasjidDetailsForm,
  saved: MasjidSettingsResponse,
  location: { latitude: number; longitude: number } | null
): UpdateMasjidSettingsRequest {
  return {
    name: f.name.trim(),
    organisation: orNull(f.organisation),
    about: orNull(f.about),
    contact: { phone: orNull(f.phone), email: orNull(f.email), website: orNull(f.website) },
    address: {
      line1: orNull(f.address),
      line2: saved.address?.line2 ?? null,
      city: orNull(f.town),
      postcode: orNull(f.postcode)?.toUpperCase() ?? null,
      country: saved.address?.country ?? 'United Kingdom',
    },
    location: location ?? saved.location ?? { latitude: null, longitude: null },
    capacity: { mens: count(f.mainHall), womens: count(f.sistersHall) },
    services: { ...saved.services, ...f.services, other: f.ownServices },
    facilities: { ...saved.facilities, ...f.facilities, other: f.ownFacilities },
  };
}

export type FormErrors = Partial<Record<'name' | 'phone' | 'email' | 'website' | 'postcode' | 'about' | 'mainHall' | 'sistersHall', string>>;

export function validate(f: MasjidDetailsForm): FormErrors {
  const e: FormErrors = {};
  if (!f.name.trim()) e.name = 'Enter the masjid’s name';
  else if (f.name.trim().length > MAX_NAME) e.name = `Keep it to ${MAX_NAME} characters so it fits under the app icon`;
  if (f.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = 'Enter an email like name@example.org';
  if (f.website.trim() && !/^(https?:\/\/)?[^\s/]+\.[^\s]+$/i.test(f.website.trim())) e.website = 'Enter a web address like nwkma.org';
  if (!isUkPhone(f.phone)) e.phone = PHONE_MESSAGE;
  if (!isUkPostcode(f.postcode)) e.postcode = POSTCODE_MESSAGE;
  if (f.about.length > MAX_ABOUT) e.about = `Keep it to ${MAX_ABOUT} characters`;
  for (const k of ['mainHall', 'sistersHall'] as const) {
    const v = f[k].trim();
    if (v && !(/^\d+$/.test(v) && Number(v) <= 100000)) e[k] = 'Enter a whole number of people';
  }
  return e;
}

export function sameForm(a: MasjidDetailsForm, b: MasjidDetailsForm) {
  return JSON.stringify(a) === JSON.stringify(b);
}

/** Adds one of the masjid's own services or facilities, or says why it can't. */
export function addOwn(list: string[], name: string, builtIn: readonly { label: string }[]): { list: string[]; error?: string } {
  const item = name.trim().replace(/\s+/g, ' ');
  if (!item) return { list };
  if (item.length > MAX_OWN_LENGTH) return { list, error: `Keep it under ${MAX_OWN_LENGTH} characters` };
  const lower = item.toLowerCase();
  if (list.some((x) => x.toLowerCase() === lower) || builtIn.some((x) => x.label.toLowerCase() === lower)) {
    return { list, error: 'That’s already on the list' };
  }
  if (list.length >= MAX_OWN) return { list, error: `You can add up to ${MAX_OWN} of your own` };
  return { list: [...list, item] };
}

/**
 * The postcode's location, for directions and the Qibla, from postcodes.io
 * (free, UK only). Null when it can't be found; the saved location then stays.
 */
export async function locatePostcode(postcode: string): Promise<{ latitude: number; longitude: number } | null> {
  try {
    const res = await fetch(`https://api.postcodes.io/postcodes/${encodeURIComponent(postcode.trim())}`);
    if (!res.ok) return null;
    const body = (await res.json()) as { result?: { latitude?: number; longitude?: number } };
    const { latitude, longitude } = body.result ?? {};
    return typeof latitude === 'number' && typeof longitude === 'number' ? { latitude, longitude } : null;
  } catch {
    return null;
  }
}

/** Checks a logo before upload: PNG or JPEG, square, at least 1024 × 1024, under 5 MB. */
export function checkLogo(file: File): Promise<string | null> {
  if (file.type !== 'image/png' && file.type !== 'image/jpeg') return Promise.resolve('Choose a PNG or JPEG image');
  if (file.size > MAX_LOGO_BYTES) return Promise.resolve('Choose an image under 5 MB');
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const { naturalWidth: w, naturalHeight: h } = img;
      if (w !== h) resolve(`The logo must be square. This one is ${w} × ${h}.`);
      else if (w < MIN_LOGO) resolve(`The logo must be at least ${MIN_LOGO} × ${MIN_LOGO}. This one is ${w} × ${h}.`);
      else resolve(null);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve('That file couldn’t be read as an image');
    };
    img.src = url;
  });
}

const LABELS: Record<keyof MasjidDetailsForm, string> = {
  name: 'Masjid name', organisation: 'Organisation', phone: 'Phone', email: 'Email', website: 'Website',
  address: 'Address', town: 'Town', postcode: 'Postcode', about: 'About', services: 'Services',
  ownServices: 'Services', facilities: 'Facilities', ownFacilities: 'Facilities', mainHall: 'Main hall',
  sistersHall: 'Sisters’ hall',
};

export interface FormChange {
  label: string;
  /** Old and new text, for a text field; absent for lists and ticks. */
  from?: string;
  to?: string;
}

/** What changed since the last save, for "Leave without saving?" (Figma 12.09). */
export function changesOf(saved: MasjidDetailsForm, now: MasjidDetailsForm): FormChange[] {
  const out: FormChange[] = [];
  const seen = new Set<string>();
  (Object.keys(LABELS) as (keyof MasjidDetailsForm)[]).forEach((key) => {
    const a = saved[key];
    const b = now[key];
    if (JSON.stringify(a) === JSON.stringify(b) || seen.has(LABELS[key])) return;
    seen.add(LABELS[key]);
    out.push(typeof a === 'string' && typeof b === 'string' ? { label: LABELS[key], from: a, to: b } : { label: LABELS[key] });
  });
  return out;
}
