/**
 * ADR 0001, "Log redaction". Bodies and socket payloads are never logged. Errors are reduced to
 * codes and stack positions, because database errors carry the values that caused them.
 */
export const REDACTED_FIELDS = [
  'pin',
  'pin_hash',
  'mobile_number',
  'token',
  'order_token',
  'order_token_hash',
  'staff_token',
  'token_hash',
  'attempt_key',
  'attempt_key_hash',
  'setup_code',
  'setup_code_hash',
  'PIN_PEPPER',
  'card_number',
  'expiry',
  'security_code',
  'authorization',
  'cookie',
  'set-cookie',
];

interface AnyError {
  name?: unknown;
  code?: unknown;
  constraint?: unknown;
  stack?: unknown;
  cause?: unknown;
}

export function safeError(error: unknown) {
  const e = (error ?? {}) as AnyError;
  const cause = (e.cause ?? {}) as AnyError;
  const stack =
    typeof e.stack === 'string' ? e.stack.split('\n').filter((line) => /^ {4}at /.test(line)) : [];
  return {
    type: typeof e.name === 'string' ? e.name : 'Error',
    // Never the message: a database error quotes the values that caused it.
    message: '[redacted]',
    code: e.code ?? cause.code,
    constraint: e.constraint ?? cause.constraint,
    stack: stack.slice(0, 8).join('\n'),
  };
}

export interface LogStream {
  write(line: string): void;
}

export function loggerOptions(stream?: LogStream) {
  return {
    level: 'info',
    ...(stream ? { stream } : {}),
    redact: REDACTED_FIELDS.flatMap((f) => {
      const key = f.includes('-') ? `["${f}"]` : f;
      return [key, f.includes('-') ? `*${key}` : `*.${key}`];
    }),
    serializers: {
      // The route pattern, not the raw URL a client typed.
      req: (req: { method: string; routeOptions?: { url?: string }; ip?: string }) => ({
        method: req.method,
        route: req.routeOptions?.url ?? 'unknown',
        ip: req.ip,
      }),
      res: (res: { statusCode: number }) => ({ statusCode: res.statusCode }),
      err: safeError,
    },
  };
}
