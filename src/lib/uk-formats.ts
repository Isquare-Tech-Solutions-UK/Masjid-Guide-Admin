/**
 * UK phone numbers and postcodes: the same rule the API checks (UkFormats.java in the backend),
 * so a form shows the problem under the field before it saves.
 */

const UK_PHONE = /^(?:0|\+44|0044)[1-9]\d{8,9}$/;
const UK_POSTCODE = /^(?:GIR ?0AA|[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2})$/;

export const PHONE_MESSAGE = 'Enter a UK phone number, e.g. 020 7946 0000 or 07700 900123';
export const POSTCODE_MESSAGE = 'Enter a UK postcode, e.g. SW1A 1AA';

/** Empty counts as fine: the field is optional. */
export function isUkPhone(value: string): boolean {
  const v = value.trim();
  return !v || UK_PHONE.test(v.replace(/[\s().-]/g, ''));
}

export function isUkPostcode(value: string): boolean {
  const v = value.trim().toUpperCase().replace(/\s+/g, ' ');
  return !v || UK_POSTCODE.test(v);
}

/** What a phone field lets you type: digits, spaces, +, brackets and dashes. Letters never go in. */
export function phoneInput(value: string): string {
  return value.replace(/[^\d\s+()-]/g, '').replace(/^\s+/, '').slice(0, 20);
}

/** What a postcode field lets you type: upper-case letters, digits and one space, at most 8 characters. */
export function postcodeInput(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9 ]/g, '').replace(/ +/g, ' ').replace(/^ /, '').slice(0, 8);
}
