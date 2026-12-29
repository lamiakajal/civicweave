import { brand } from "@/config/brand";
import { ok } from "@/server/http/response";

export const dynamic = "force-dynamic";

/** Liveness probe. Database checks are added once the database phase lands. */
export function GET() {
  return ok({
    status: "ok",
    service: brand.name,
    version: brand.version,
    time: new Date().toISOString(),
  });
}
