import { startStripeConnect } from '@/lib/api/settings';
import { masjidZone, parseServerTime } from '@/lib/masjid-time';

/** Where to come back to after Stripe: My Masjid → Donations & bank, or the onboarding step. */
export type StripeReturn = 'bank' | 'onboarding';

const RETURN_KEY = 'mg.stripeReturn';

export const PAYMENT_METHODS = 'Card, Apple Pay, Google Pay and PayPal';

/**
 * Stripe Connect (MG-223): asks the API for Stripe's page and goes there. The
 * admin signs in to the masjid's Stripe account (or creates one) and Stripe
 * sends them back to /stripe/callback.
 */
export async function goToStripe(from: StripeReturn): Promise<void> {
  const url = await startStripeConnect();
  try { sessionStorage.setItem(RETURN_KEY, from); } catch { /* private mode: comes back to Donations & bank */ }
  window.location.assign(url);
}

/** The page to land on after /stripe/callback. */
export function stripeReturnPath(): string {
  let from: string | null = null;
  try { from = sessionStorage.getItem(RETURN_KEY); } catch { /* ignore */ }
  return from === 'onboarding' ? '/onboarding' : '/settings?tab=bank';
}

export function clearStripeReturn() {
  try { sessionStorage.removeItem(RETURN_KEY); } catch { /* ignore */ }
}

/** "Live · connected 3 Oct 2026 by Imran K." */
export function connectionSummary(mode: string | null, at: string | null, by: string | null | undefined) {
  const parts = [mode === 'test' ? 'Test mode' : 'Live'];
  if (at) {
    const date = parseServerTime(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: masjidZone() });
    parts.push(by ? `connected ${date} by ${by}` : `connected ${date}`);
  }
  return parts.join(' · ');
}

/** Stripe's own dashboard, where the masjid sees donations and payouts. */
export const STRIPE_DASHBOARD_URL = 'https://dashboard.stripe.com';

const JUST_CONNECTED_KEY = 'mg.stripeJustConnected';

/** Remembers, for the page we return to, that Stripe was just connected. */
export function markJustConnected() {
  try { sessionStorage.setItem(JUST_CONNECTED_KEY, '1'); } catch { /* ignore */ }
}

/** Stripe was just connected: show "Stripe connected" (then call clearJustConnected). */
export function justConnected(): boolean {
  try { return sessionStorage.getItem(JUST_CONNECTED_KEY) === '1'; } catch { return false; }
}

export function clearJustConnected() {
  try { sessionStorage.removeItem(JUST_CONNECTED_KEY); } catch { /* ignore */ }
}
