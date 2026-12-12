import { featuresOf, type Features } from './plan-catalogue';

/**
 * Masjid Guide plans (Figma "Plan Badge" and 09.27 Compare plans). What each
 * plan includes comes from the MG Console (see plan-catalogue.ts); prices are
 * still set here.
 */
export type Plan = 'free' | 'starter' | 'pro';

export const PLANS: readonly Plan[] = ['free', 'starter', 'pro'];

export const PLAN_LABEL: Record<Plan, string> = { free: 'Free', starter: 'Starter', pro: 'Pro' };

/** The plan the server sends; anything else (or nothing yet) counts as Free. */
export function planOf(value: string | null | undefined): Plan {
  const v = value?.trim().toLowerCase();
  return v === 'starter' || v === 'pro' ? v : 'free';
}

/** The plan includes everything on `needed` (Free < Starter < Pro). */
export function hasPlan(plan: Plan, needed: Plan): boolean {
  return PLANS.indexOf(plan) >= PLANS.indexOf(needed);
}

/** The plans that include something first offered on `from`. */
export function plansFrom(from: Plan): Plan[] {
  return PLANS.filter((p) => hasPlan(p, from));
}

/** Website looks in the order plans unlock them: a plan with N themes gets the first N. */
export const WEBSITE_LOOKS: readonly string[] = ['classic', 'simple', 'modern', 'heritage', 'midnight', 'andalus', 'sand', 'ocean', 'bloom', 'mono'];

/** Masjid TV colour sets in the order plans unlock them. */
export const TV_THEME_ORDER: readonly string[] = ['emerald', 'daylight', 'midnight', 'maroon', 'teal'];

const limitOf = (plan: Plan, key: string): number | null => {
  const v = featuresOf(plan)[key];
  return typeof v === 'number' ? v : null;
};

const within = (order: readonly string[], limit: number | null, key: string) => {
  const i = order.indexOf(key);
  return limit === null || i < 0 || i < limit;
};

/** The plan's own setting for an on/off feature, from the MG Console. */
export function planHas(plan: Plan, key: string): boolean {
  return featuresOf(plan)[key] === true;
}

/** The plans that include an on/off feature. */
export function plansWith(key: string): Plan[] {
  return PLANS.filter((p) => planHas(p, key));
}

/** The masjid's own app (MG App) is on the plan. */
export const hasApp = (plan: Plan) => planHas(plan, 'product.app');

export function lookAllowed(plan: Plan, key: string): boolean {
  return within(WEBSITE_LOOKS, limitOf(plan, 'website.themes'), key);
}

export function tvThemeAllowed(plan: Plan, key: string): boolean {
  return within(TV_THEME_ORDER, limitOf(plan, 'tv.colour_sets'), key);
}

/** The first plan (Free, Starter, Pro) that includes a look, for its badge. */
export function lookPlan(key: string): Plan {
  return PLANS.find((p) => lookAllowed(p, key)) ?? 'pro';
}

export function tvThemePlan(key: string): Plan {
  return PLANS.find((p) => tvThemeAllowed(p, key)) ?? 'pro';
}

const countOn = (order: readonly string[], limit: number | null) => (limit === null ? order.length : Math.min(limit, order.length));

/** "5 of 10 themes" */
export function themesOnPlan(plan: Plan): string {
  const all = WEBSITE_LOOKS.length;
  const n = countOn(WEBSITE_LOOKS, limitOf(plan, 'website.themes'));
  return n === all ? `all ${all} themes` : `${n} of ${all} themes`;
}

/** "all 5 colour sets" or "2 of 5 colour sets" */
export function colourSetsOnPlan(plan: Plan): string {
  const all = TV_THEME_ORDER.length;
  const n = countOn(TV_THEME_ORDER, limitOf(plan, 'tv.colour_sets'));
  return n === all ? `all ${all} colour sets` : `${n} of ${all} colour sets`;
}

/**
 * Whether the masjid has the Application. The server sends the products its plan includes
 * (set in the MG Console); an older server without them falls back to the plan's features.
 */
export function hasApplication(o: { plan?: string; products?: { app: boolean } } | null | undefined): boolean {
  if (!o) return false;
  return o.products ? o.products.app : hasApp(planOf(o.plan));
}

/** Our team changes a masjid's plan: admins call us (placeholder number until the real line is confirmed). */
export const PLAN_PHONE = '0800 000 0000';
export const PLAN_PHONE_URL = `tel:${PLAN_PHONE.replace(/\s/g, '')}`;

export interface PlanPrice {
  price: string;
  per: string;
  pitch: string;
  note?: string;
}

export const PLAN_PRICES: Record<Plan, PlanPrice> = {
  free: { price: '£0', per: 'Free, forever', pitch: 'Get your masjid online — website and TV screens.' },
  starter: {
    price: '£9.99',
    per: 'a month · or £99 a year',
    pitch: 'Your own app, in your masjid’s name.',
    note: 'Plus Apple & Google store fees, paid by the masjid',
  },
  pro: { price: '£24.99', per: 'a month · or £249 a year', pitch: 'For busy masjids — every look and more screens.' },
};

/** A cell: true = included, false = not included (—), or a short value. */
export type PlanCell = boolean | string;

export interface PlanRow {
  label: string;
  hint?: string;
  /** The cell for one plan, from its features. */
  cell: (f: Features) => PlanCell;
}

export interface PlanGroup {
  title: string;
  icon: string;
  rows: PlanRow[];
}

const on = (key: string) => (f: Features) => f[key] === true;
const always = () => true;
const limit = (key: string, unit: (n: number) => string, unlimited = 'Unlimited') => (f: Features) => {
  const v = f[key];
  if (typeof v !== 'number') return unlimited;
  return v === 0 ? false : unit(v);
};

/** What each plan includes (Figma 09.27), with cells from the plans set in the MG Console. */
export const PLAN_FEATURES: PlanGroup[] = [
  {
    title: 'Prayer times',
    icon: '/icons/line/clock.svg',
    rows: [
      { label: 'Prayer and Jama’ah times', cell: always },
      { label: 'Jumu’ah times and monthly timetable', cell: always },
    ],
  },
  {
    title: 'Announcements & events',
    icon: '/icons/line/notification.svg',
    rows: [
      { label: 'Announcements', cell: limit('announcements.per_month', (n) => `${n} a month`) },
      { label: 'Events', cell: limit('events.per_month', (n) => `${n} a month`) },
      { label: 'Urgent notices', hint: 'Closures and other urgent news — always allowed', cell: always },
      { label: 'Push notifications to phones', cell: on('push.notifications') },
      { label: 'Scheduled and repeating posts', cell: on('posts.scheduling') },
    ],
  },
  {
    title: 'Donations & campaigns',
    icon: '/icons/line/heart.svg',
    rows: [
      { label: 'Campaigns and online giving', hint: '100% goes to your bank — we take 0%', cell: on('donations.online') },
      { label: 'Giving in the app', cell: on('donations.in_app') },
      { label: 'Campaign tools', cell: on('donations.campaign_tools') },
    ],
  },
  {
    title: 'Application — your own app',
    icon: '/icons/line/mobile.svg',
    rows: [
      { label: 'Your own app in your masjid’s name', hint: 'We publish it on the App Store and Google Play', cell: on('product.app') },
      { label: 'Brand colour', cell: (f) => (f['product.app'] !== true ? false : f['app.any_colour'] === true ? 'Any colour' : '5 colours') },
    ],
  },
  {
    title: 'Pages — your website',
    icon: '/icons/access/global.svg',
    rows: [
      { label: 'Free web address', hint: 'yourmasjid.masjidguide.com', cell: on('product.pages') },
      { label: '9 ready-made pages', cell: on('product.pages') },
      { label: 'Website themes', cell: limit('website.themes', (n) => (n >= WEBSITE_LOOKS.length ? `All ${WEBSITE_LOOKS.length}` : String(n)), `All ${WEBSITE_LOOKS.length}`) },
      { label: 'Your own domain', cell: on('website.custom_domain') },
    ],
  },
  {
    title: 'Screens — prayer times on TVs',
    icon: '/icons/line/monitor-mobbile.svg',
    rows: [
      { label: 'TV screens', cell: (f) => (f['product.screens'] !== true ? false : limit('tv.screens', String)(f)) },
      { label: 'Screen colour sets', cell: limit('tv.colour_sets', (n) => (n >= TV_THEME_ORDER.length ? `All ${TV_THEME_ORDER.length}` : String(n)), `All ${TV_THEME_ORDER.length}`) },
      { label: 'Emergency message', hint: 'Takes over every screen at once', cell: on('product.screens') },
      { label: 'Custom slides and per-screen content', cell: on('tv.custom_slides') },
    ],
  },
  {
    title: 'Ramadan Mode',
    icon: '/icons/line/moon.svg',
    rows: [
      { label: 'Ramadan on your website and TVs', cell: on('ramadan.web_tv') },
      { label: 'Ramadan in the app and sponsor an iftar', cell: on('ramadan.app') },
      { label: 'Nightly giving and Ramadan report', cell: on('ramadan.giving_reports') },
    ],
  },
  {
    title: 'Storage & support',
    icon: '/icons/line/call.svg',
    rows: [
      { label: 'Storage for images', cell: limit('storage.gb', (n) => `${n} GB`) },
      { label: 'Help by phone', cell: (f) => (f['support.priority'] === true ? 'Priority' : true) },
      { label: 'Insights and reports', cell: on('insights.reports') },
    ],
  },
];
