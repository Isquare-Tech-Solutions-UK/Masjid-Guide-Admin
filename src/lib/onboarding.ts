import type { AdminUserResponse } from '@/types/api';

/** Where the first-sign-in set-up lives (MG Dashboard 13). */
export const ONBOARDING_PATH = '/onboarding';

/** Home with the one-tip quick tour over it (13.09). */
export const TOUR_PATH = '/dashboard?tour=1';

/** The 4 checks, in order (13.02); their number is their step. */
export const ONBOARDING_STEPS = [
  { step: 1, label: 'Masjid details', icon: '/icons/islamic/mosque-01.svg', hint: 'Name, address, contact details and logo' },
  { step: 2, label: 'Prayer times', icon: '/icons/islamic/salah.svg', hint: 'Your timetable and Jama’ah times' },
  { step: 3, label: 'Donations', icon: '/icons/islamic/charity.svg', hint: 'Connect Stripe so people can give in the app — or do it later' },
  { step: 4, label: 'Application, Pages & Screens', icon: '/icons/line/monitor-mobbile.svg', hint: 'See what’s ready and share your app' },
] as const;

export const LAST_STEP = 4;
/** The "all set" screen (13.07) comes after the last step. */
export const ALL_SET = LAST_STEP + 1;

/** True while an admin our team created hasn't finished or skipped the set-up. */
export function onboardingPending(user: AdminUserResponse | null | undefined): boolean {
  return user?.onboarding?.status === 'pending';
}

/** Where the admin goes once their own password is set. */
export function afterPasswordPath(user: AdminUserResponse | null | undefined): string {
  return onboardingPending(user) ? ONBOARDING_PATH : '/dashboard';
}

export function firstNameOf(fullName: string | null | undefined): string {
  return fullName?.trim().split(/\s+/)[0] ?? '';
}
