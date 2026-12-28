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

export type OnboardingStepInfo = { step: number; label: string; icon: string; hint: string };

/**
 * The steps with the server's labels (MG-218, B11): the same list the MG Console tracks, and the
 * last step names only the masjid's products ("Pages & Screens" on Free, which has no app).
 */
export function onboardingStepsFor(server: { step: number; label: string }[] | null | undefined, hasApp = true): OnboardingStepInfo[] {
  return ONBOARDING_STEPS.map((s) => {
    const label = server?.find((x) => x.step === s.step)?.label ?? s.label;
    const hint = s.step === 4 && !hasApp ? 'See what’s ready on your website and screens' : s.hint;
    return { ...s, label, hint };
  });
}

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
