/**
 * Consistent JSON envelope for every public API response:
 *   success: { data, meta? }
 *   failure: { error: { code, message, details? } }
 * Web and future mobile clients can rely on this shape.
 */
export type ApiErrorCode =
  | "bad_request"
  | "validation_failed"
  | "unauthenticated"
  | "forbidden"
  | "not_found"
  | "conflict"
  | "rate_limited"
  | "internal_error"
  | "service_unavailable";

const ERROR_STATUS: Record<ApiErrorCode, number> = {
  bad_request: 400,
  validation_failed: 422,
  unauthenticated: 401,
  forbidden: 403,
  not_found: 404,
  conflict: 409,
  rate_limited: 429,
  internal_error: 500,
  service_unavailable: 503,
};

const NO_STORE = { "Cache-Control": "no-store" };

interface OkOptions {
  status?: number;
  meta?: Record<string, unknown>;
  headers?: HeadersInit;
}

export function ok<T>(data: T, options: OkOptions = {}): Response {
  const body = options.meta ? { data, meta: options.meta } : { data };
  return Response.json(body, {
    status: options.status ?? 200,
    headers: { ...NO_STORE, ...Object.fromEntries(new Headers(options.headers)) },
  });
}

export function fail(code: ApiErrorCode, message: string, details?: unknown): Response {
  const error = details === undefined ? { code, message } : { code, message, details };
  return Response.json({ error }, { status: ERROR_STATUS[code], headers: NO_STORE });
}
