import { MAX_IMAGE_BYTES } from "@/domain/attachments";
import { authenticateApi } from "@/server/auth/api-guard";
import { toErrorResponse } from "@/server/http/errors";
import { fail, ok } from "@/server/http/response";
import { saveUpload } from "@/server/services/uploads";

export const dynamic = "force-dynamic";

/** Uploads one photo (multipart field "file"). Returns an id to attach to a report. */
export async function POST(request: Request) {
  const auth = await authenticateApi(request, { permission: "issues:create" });
  if (!auth.ok) return auth.response;

  // Reject oversized bodies before reading them (a little headroom for multipart framing).
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MAX_IMAGE_BYTES + 64 * 1024) {
    return fail("validation_failed", "That photo is too large.");
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail("bad_request", "Send the photo as multipart form data.");
  }
  const file = form.get("file");
  if (!(file instanceof File)) return fail("bad_request", 'Include the photo in a "file" field.');

  try {
    return ok(await saveUpload(auth.user, file), { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
