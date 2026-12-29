import { createIssueSchema, listIssuesSchema } from "@/lib/validation/issue";
import { authenticateApi } from "@/server/auth/api-guard";
import { toErrorResponse } from "@/server/http/errors";
import { fail, ok } from "@/server/http/response";
import { createIssue, listIssues } from "@/server/services/issues";

export const dynamic = "force-dynamic";

/** Lists issues the caller may see: own reports, own department, assigned work, or all (admin). */
export async function GET(request: Request) {
  const auth = await authenticateApi(request);
  if (!auth.ok) return auth.response;

  const parsed = listIssuesSchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) {
    return fail(
      "validation_failed",
      "Check the query parameters.",
      parsed.error.flatten().fieldErrors,
    );
  }
  try {
    const { items, meta } = await listIssues(auth.user, parsed.data);
    return ok(items, { meta: { ...meta } });
  } catch (error) {
    return toErrorResponse(error);
  }
}

/** Submits a new report. Citizens only. */
export async function POST(request: Request) {
  const auth = await authenticateApi(request, { permission: "issues:create" });
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("bad_request", "The request body must be valid JSON.");
  }
  const parsed = createIssueSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      "validation_failed",
      "Check the highlighted fields.",
      parsed.error.flatten().fieldErrors,
    );
  }
  try {
    return ok(await createIssue(auth.user, parsed.data), { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
