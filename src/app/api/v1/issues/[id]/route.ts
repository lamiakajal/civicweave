import { authenticateApi } from "@/server/auth/api-guard";
import { toErrorResponse } from "@/server/http/errors";
import { fail, ok } from "@/server/http/response";
import { getIssueDetail } from "@/server/services/issues";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await authenticateApi(request);
  if (!auth.ok) return auth.response;
  const { id } = await params;
  try {
    const issue = await getIssueDetail(auth.user, id);
    // Missing and out-of-scope issues look identical, so ids cannot be probed.
    return issue ? ok(issue) : fail("not_found", "Issue not found.");
  } catch (error) {
    return toErrorResponse(error);
  }
}
