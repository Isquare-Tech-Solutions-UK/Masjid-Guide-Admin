import { masjidZone, parseServerTime } from '@/lib/masjid-time';

export interface StripeKeyInput {
  publishableKey: string;
  secretKey: string;
  webhookSecret: string;
}

export type KeyErrors = Partial<Record<keyof StripeKeyInput, string>>;

export const CHECK_IN_STRIPE = 'This key doesn’t look right — check it in Stripe → Developers → API keys.';

const modeOf = (key: string) => (key.includes('_live_') ? 'live' : key.includes('_test_') ? 'test' : null);

/**
 * The checks that need no network, one message per field. When updating, an
 * empty secret or signing secret keeps the saved one. Stripe checks the rest.
 */
export function checkKeys(k: StripeKeyInput, updating: boolean): KeyErrors {
  const e: KeyErrors = {};
  const pk = k.publishableKey.trim();
  const sk = k.secretKey.trim();
  const wh = k.webhookSecret.trim();
  if (!pk) e.publishableKey = 'Paste the publishable key from Stripe → Developers → API keys.';
  else if (!pk.startsWith('pk_')) e.publishableKey = CHECK_IN_STRIPE;
  if (!sk && !updating) e.secretKey = 'Paste the secret key from Stripe → Developers → API keys.';
  else if (sk && !(sk.startsWith('sk_') || sk.startsWith('rk_'))) e.secretKey = CHECK_IN_STRIPE;
  if (wh && !wh.startsWith('whsec_')) e.webhookSecret = 'A signing secret starts with whsec_. Find it in Stripe → Developers → Webhooks.';
  const pm = modeOf(pk);
  const sm = sk ? modeOf(sk) : null;
  if (!e.publishableKey && !e.secretKey && pm && sm && pm !== sm) {
    e.secretKey = `This is a ${sm} key but the publishable key is a ${pm} key. Use two keys from the same mode.`;
  }
  return e;
}

/** A saved secret shown masked, e.g. sk_live_••••••••4f2a. */
export function maskedKey(prefix: string, last4: string | null | undefined) {
  return `${prefix}${'•'.repeat(12)}${last4 ?? ''}`;
}

/** "Live keys · last updated 3 Oct 2026 by Imran K." */
export function keysSummary(mode: string | null, updatedAt: string | null, by: string | null | undefined) {
  const parts = [mode === 'test' ? 'Test keys' : 'Live keys'];
  if (updatedAt) {
    const date = parseServerTime(updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: masjidZone() });
    parts.push(by ? `last updated ${date} by ${by}` : `last updated ${date}`);
  }
  return parts.join(' · ');
}

export const PAYMENT_METHODS = 'Card, Apple Pay, Google Pay and PayPal';
