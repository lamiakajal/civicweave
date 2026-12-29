import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/server/auth/auth";
import { fail } from "@/server/http/response";

// Owned by the authentication library: sign-up, sign-in, sign-out, sessions and
// password change. The documented application API lives under /api/v1.
function handlerFor(method: "GET" | "POST") {
  return async (request: Request): Promise<Response> => {
    let handlers: ReturnType<typeof toNextJsHandler>;
    try {
      handlers = toNextJsHandler(getAuth());
    } catch {
      return fail("service_unavailable", "Authentication is not configured on this server.");
    }
    return handlers[method](request);
  };
}

export const GET = handlerFor("GET");
export const POST = handlerFor("POST");
