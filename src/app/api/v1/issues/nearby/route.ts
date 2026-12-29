import { nearbyQuerySchema } from "@/lib/validation/issue";
import { authenticateApi } from "@/server/auth/api-guard";
import { toErrorResponse } from "@/server/http/errors";
import { fail, ok } from "@/server/http/response";
import { findNearbyIssues } from "@/server/services/nearby";

export const dynamic = "force-dynamic";

/** Open reports of the same category within 100 m of a point. */
export async function GET(request: Request) {
  const auth = await authenticateApi(request);
  if (!auth.ok) return auth.response;

  const parsed = nearbyQuerySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) {
    return fail("validation_failed", "Check the query parameters.", parsed.error.flatten().fieldErrors);
  }
  try {
    return ok(await findNearbyIssues(parsed.data));
  } catch (error) {
    return toErrorResponse(error);
  }
}
