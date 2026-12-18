import { createHash, randomBytes } from 'node:crypto';

/** 256 random bits (NFR-SEC-02 asks for at least 128). Only hashes are stored. */
export const newToken = (): string => randomBytes(32).toString('base64url');
export const sha256 = (value: string): string => createHash('sha256').update(value).digest('hex');
