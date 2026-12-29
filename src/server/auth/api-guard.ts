import "server-only";
import { fail } from "@/server/http/response";
import { isMutatingMethod, isSameOrigin } from "@/server/http/origin";
import { evaluateAccess, type AccessRequirement } from "./access";
import { getCurrentUser } from "./session";
import type { CurrentUser } from "./types";

export type ApiAuthResult = { ok: true; user: CurrentUser } | { ok: false; response: Response };

/**
 * Entry point for every protected Route Handler: blocks cross-site writes,
 * requires a signed-in active user, then checks the role requirement.
 * Scope checks (ownership, department, assignment) follow in the service layer.
 */
export async function authenticateApi(
  request: Request,
  requirement: AccessRequirement = {},
): Promise<ApiAuthResult> {
  if (isMutatingMethod(request.method) && !isSameOrigin(request.headers.get("origin"), request.url)) {
    return { ok: false, response: fail("forbidden", "Cross-origin requests are not allowed.") };
  }

  let user: CurrentUser | null;
  try {
    user = await getCurrentUser();
  } catch {
    return { ok: false, response: fail("service_unavailable", "Authentication is currently unavailable.") };
  }

  const decision = evaluateAccess(user, requirement);
  if (!decision.allowed) {
    return decision.reason === "unauthenticated"
      ? { ok: false, response: fail("unauthenticated", "Sign in to continue.") }
      : { ok: false, response: fail("forbidden", "You do not have permission to do that.") };
  }
  return { ok: true, user: user! };
}
