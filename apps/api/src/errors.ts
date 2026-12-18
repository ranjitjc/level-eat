import type { ErrorCode, ErrorResponse } from '@level-eat/shared';

const STATUS: Record<ErrorCode, number> = {
  invalid_request: 400,
  payload_too_large: 413,
  not_found: 404,
  unauthorized: 401,
  forbidden: 403,
  rate_limited: 429,
  invalid_credentials: 401,
  no_pin: 403,
  account_locked: 403,
  invalid_field: 400,
  setup_done: 409,
  setup_code_expired: 400,
  setup_code_invalid: 400,
  status_conflict: 409,
  internal: 500,
};

export class ApiError extends Error {
  readonly body: ErrorResponse;
  readonly statusCode: number;
  constructor(code: ErrorCode, details: Omit<ErrorResponse['error'], 'code'> = {}) {
    super(code);
    this.body = { error: { code, ...details } };
    this.statusCode = STATUS[code];
  }
}
