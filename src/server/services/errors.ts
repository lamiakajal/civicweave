import type { ApiErrorCode } from "@/server/http/response";

/** An expected failure raised by a service; routes turn it into an API error. */
export class ServiceError extends Error {
  constructor(
    public readonly code: ApiErrorCode,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
  }
}
