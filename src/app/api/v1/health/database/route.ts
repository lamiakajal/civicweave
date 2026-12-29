import { getServerEnv } from "@/server/config/env";
import { connectToDatabase } from "@/server/db/connection";
import { fail, ok } from "@/server/http/response";

export const dynamic = "force-dynamic";

/** Readiness probe: reports whether the database is configured and reachable. */
export async function GET() {
  let configured: boolean;
  try {
    configured = Boolean(getServerEnv().MONGODB_URI);
  } catch {
    return fail("internal_error", "Server configuration is invalid.");
  }
  if (!configured) return ok({ database: "not_configured" });

  try {
    const mongoose = await connectToDatabase();
    await mongoose.connection.db?.admin().ping();
    return ok({ database: "ok" });
  } catch {
    // Connection errors can contain host names, so they are not returned to callers.
    return fail("service_unavailable", "The database is not reachable.");
  }
}
