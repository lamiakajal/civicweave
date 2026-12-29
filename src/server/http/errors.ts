import { ServiceError } from "@/server/services/errors";
import { fail } from "./response";

/** Maps service failures to API errors. Anything unexpected becomes a generic 500. */
export function toErrorResponse(error: unknown): Response {
  if (error instanceof ServiceError) return fail(error.code, error.message, error.details);
  console.error("Unexpected API error", error instanceof Error ? error.name : "unknown");
  return fail("internal_error", "Something went wrong. Please try again.");
}
