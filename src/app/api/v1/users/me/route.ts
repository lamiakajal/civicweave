import { profileSchema } from "@/lib/validation/auth";
import { authenticateApi } from "@/server/auth/api-guard";
import { fail, ok } from "@/server/http/response";
import { getProfileView, updateOwnName } from "@/server/services/profile";

export const dynamic = "force-dynamic";

/** Current user's profile. */
export async function GET(request: Request) {
  const auth = await authenticateApi(request);
  if (!auth.ok) return auth.response;
  try {
    return ok(await getProfileView(auth.user));
  } catch {
    return fail("internal_error", "Could not load your profile.");
  }
}

/** Updates the current user's display name. Role and email cannot be changed here. */
export async function PATCH(request: Request) {
  const auth = await authenticateApi(request);
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("bad_request", "The request body must be valid JSON.");
  }

  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return fail("validation_failed", "Check the highlighted fields.", parsed.error.flatten().fieldErrors);
  }

  try {
    await updateOwnName(auth.user, parsed.data.name);
    return ok(await getProfileView({ ...auth.user, name: parsed.data.name }));
  } catch {
    return fail("internal_error", "Could not update your profile.");
  }
}
