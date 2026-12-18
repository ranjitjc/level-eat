/** Checkout field rules R-NAME, R-PHONE, R-CARD, R-EXP, R-CVC, checked on the phone and the server. */
import { zonedParts } from './time.ts';
import type { WordingKey } from './wording.ts';

export const SUCCESS_CARD_NUMBER = '4242424242424242';
export const DECLINE_CARD_NUMBER = '4000000000000002';
export const MAX_NAME_LENGTH = 40;

export function checkFirstName(value: string): WordingKey | null {
  const length = [...value.trim()].length;
  if (length === 0) return 'w.err.name.empty';
  return length > MAX_NAME_LENGTH ? 'w.err.name.long' : null;
}

/** The 10 digits, or null when the number is not a US mobile number. */
export function normalizeMobileNumber(value: string): string | null {
  const digits = value.replace(/[\s\-.()]/g, '').replace(/^(\+1|1)/, '');
  return /^\d{10}$/.test(digits) ? digits : null;
}

export function checkMobileNumber(value: string): WordingKey | null {
  return normalizeMobileNumber(value) === null ? 'w.err.phone' : null;
}

export const normalizeCardNumber = (value: string): string => value.replace(/\s/g, '');

export function checkCardNumber(value: string): WordingKey | null {
  return /^\d{16}$/.test(normalizeCardNumber(value)) ? null : 'w.err.card';
}

/** MM/YY, a real month, not before the current month in New York. */
export function checkExpiry(value: string, now: Date = new Date()): WordingKey | null {
  const match = /^(0[1-9]|1[0-2])\/(\d\d)$/.exec(value.trim());
  if (!match) return 'w.err.expiry.format';
  return `20${match[2]}-${match[1]}` < zonedParts(now).month ? 'w.err.expiry.past' : null;
}

export function checkSecurityCode(value: string): WordingKey | null {
  return /^\d{3}$/.test(value) ? null : 'w.err.cvc';
}
