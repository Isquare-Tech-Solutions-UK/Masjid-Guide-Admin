/**
 * Masjid Guide plans (Figma "Plan Badge" and 09.27 Compare plans).
 * DRAFT: plans, prices and limits are not final. Change them here and every
 * screen follows.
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

/** The first plan with each website look (Figma 09.06/09.10). */
export const WEBSITE_LOOK_PLAN: Record<string, Plan> = {
  classic: 'free',
  simple: 'free',
  modern: 'starter',
  heritage: 'starter',
  midnight: 'starter',
  andalus: 'pro',
  sand: 'pro',
  ocean: 'pro',
  bloom: 'pro',
  mono: 'pro',
};

/** The first plan with each Masjid TV colour set (Figma 09.18). */
export const TV_THEME_PLAN: Record<string, Plan> = {
  emerald: 'free',
  daylight: 'free',
  midnight: 'starter',
  maroon: 'starter',
  teal: 'starter',
};

export function lookPlan(key: string): Plan {
  return WEBSITE_LOOK_PLAN[key] ?? 'free';
}

export function tvThemePlan(key: string): Plan {
  return TV_THEME_PLAN[key] ?? 'free';
}

const countOn = (map: Record<string, Plan>, plan: Plan) => Object.values(map).filter((p) => hasPlan(plan, p)).length;

/** "5 of 10 themes" */
export function themesOnPlan(plan: Plan): string {
  const all = Object.keys(WEBSITE_LOOK_PLAN).length;
  const n = countOn(WEBSITE_LOOK_PLAN, plan);
  return n === all ? `all ${all} themes` : `${n} of ${all} themes`;
}

/** "all 5 colour sets" or "2 of 5 colour sets" */
export function colourSetsOnPlan(plan: Plan): string {
  const all = Object.keys(TV_THEME_PLAN).length;
  const n = countOn(TV_THEME_PLAN, plan);
  return n === all ? `all ${all} colour sets` : `${n} of ${all} colour sets`;
}

/** The Application (the masjid's own app) comes with Starter and Pro. */
export const APPLICATION_PLAN: Plan = 'starter';

/**
 * Whether the masjid has the Application. The server's product flags are the one source (the
 * MG Console shows and sets the same ones, MG-218 B5); an older server without them falls back to the plan.
 */
export function hasApplication(o: { plan?: string; products?: { app: boolean } } | null | undefined): boolean {
  if (!o) return false;
  return o.products ? o.products.app : hasPlan(planOf(o.plan), APPLICATION_PLAN);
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
  cells: [PlanCell, PlanCell, PlanCell];
}

export interface PlanGroup {
  title: string;
  icon: string;
  rows: PlanRow[];
}

/** What each plan includes (Figma 09.27), in the order Free, Starter, Pro. */
export const PLAN_FEATURES: PlanGroup[] = [
  {
    title: 'Prayer times',
    icon: '/icons/line/clock.svg',
    rows: [
      { label: 'Prayer and Jama’ah times', cells: [true, true, true] },
      { label: 'Jumu’ah times and monthly timetable', cells: [true, true, true] },
    ],
  },
  {
    title: 'Announcements & events',
    icon: '/icons/line/notification.svg',
    rows: [
      { label: 'Announcements', cells: ['30 a month', 'Unlimited', 'Unlimited'] },
      { label: 'Events', cells: ['10 a month', 'Unlimited', 'Unlimited'] },
      { label: 'Urgent notices', hint: 'Closures and other urgent news — always allowed', cells: [true, true, true] },
      { label: 'Push notifications to phones', cells: [false, true, true] },
      { label: 'Scheduled and repeating posts', cells: [false, true, true] },
    ],
  },
  {
    title: 'Donations & campaigns',
    icon: '/icons/line/heart.svg',
    rows: [
      { label: 'Campaigns and online giving', hint: '100% goes to your bank — we take 0%', cells: [true, true, true] },
      { label: 'Giving in the app', cells: [false, true, true] },
      { label: 'Campaign tools', cells: [false, false, true] },
    ],
  },
  {
    title: 'Application — your own app',
    icon: '/icons/line/mobile.svg',
    rows: [
      { label: 'Your own app in your masjid’s name', hint: 'We publish it on the App Store and Google Play', cells: [false, true, true] },
      { label: 'Brand colour', cells: [false, '5 colours', 'Any colour'] },
    ],
  },
  {
    title: 'Pages — your website',
    icon: '/icons/access/global.svg',
    rows: [
      { label: 'Free web address', hint: 'yourmasjid.masjidguide.com', cells: [true, true, true] },
      { label: '9 ready-made pages', cells: [true, true, true] },
      { label: 'Website themes', cells: ['2', '5', 'All 10'] },
      { label: 'Your own domain', cells: [false, 'One you own', 'Own or new'] },
    ],
  },
  {
    title: 'Screens — prayer times on TVs',
    icon: '/icons/line/monitor-mobbile.svg',
    rows: [
      { label: 'TV screens', cells: ['2', '3', 'Unlimited'] },
      { label: 'Screen colour sets', cells: ['2', 'All 5', 'All 5 + new'] },
      { label: 'Emergency message', hint: 'Takes over every screen at once', cells: [true, true, true] },
      { label: 'Custom slides and per-screen content', cells: [false, false, true] },
    ],
  },
  {
    title: 'Ramadan Mode',
    icon: '/icons/line/moon.svg',
    rows: [
      { label: 'Ramadan on your website and TVs', cells: [true, true, true] },
      { label: 'Ramadan in the app and sponsor an iftar', cells: [false, true, true] },
      { label: 'Nightly giving and Ramadan report', cells: [false, false, true] },
    ],
  },
  {
    title: 'Storage & support',
    icon: '/icons/line/call.svg',
    rows: [
      { label: 'Storage for images', cells: ['1 GB', '5 GB', '20 GB'] },
      { label: 'Help by phone', cells: [true, true, 'Priority'] },
      { label: 'Insights and reports', cells: [false, false, true] },
    ],
  },
];
