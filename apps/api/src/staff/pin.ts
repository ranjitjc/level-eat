/** ADR 0004, "PIN hashing": scrypt over an HMAC of the PIN with the pepper. */
import { createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

const N = 32768;
const r = 8;
const p = 3;
const KEY_BYTES = 32;

function derive(pin: string, pepper: string, salt: Buffer, n: number, rr: number, pp: number) {
  const input = createHmac('sha256', pepper).update(pin).digest();
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(input, salt, KEY_BYTES, { N: n, r: rr, p: pp, maxmem: 64 * 1024 * 1024 }, (err, key) =>
      err ? reject(err) : resolve(key),
    );
  });
}

export async function hashPin(pin: string, pepper: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await derive(pin, pepper, salt, N, r, p);
  return ['scrypt', N, r, p, salt.toString('base64'), key.toString('base64')].join('$');
}

export async function verifyPin(pin: string, pepper: string, stored: string): Promise<boolean> {
  const [, n, rr, pp, salt, key] = stored.split('$');
  const expected = Buffer.from(key!, 'base64');
  const given = await derive(
    pin,
    pepper,
    Buffer.from(salt!, 'base64'),
    Number(n),
    Number(rr),
    Number(pp),
  );
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/** Crockford base32: no I, L, O or U. */
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

/** 10 characters, 50 random bits. */
export const newSetupCode = (): string =>
  [...randomBytes(10)].map((b) => ALPHABET[b % 32]).join('');

/** Accepts lower case, spaces and hyphens, and O, I, L for the digits they look like. */
export const normalizeSetupCode = (code: string): string =>
  code.toUpperCase().replace(/[\s-]/g, '').replaceAll('O', '0').replace(/[IL]/g, '1');
