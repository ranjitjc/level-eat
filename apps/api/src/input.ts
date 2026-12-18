/** Shapes of client input that more than one edge checks. */

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Control characters and lone surrogates: PostgreSQL refuses NUL, and none belongs in a name. */
export const hasUnsafeText = (value: string): boolean => /[\p{Cc}\p{Cs}]/u.test(value);
