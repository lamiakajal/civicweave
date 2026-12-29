import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

/**
 * Optimistic gate: sends visitors without a session cookie to the sign-in page.
 * It does not prove the session is valid. Every protected page and API still
 * verifies the session and role on the server.
 */
export function middleware(request: NextRequest) {
  if (getSessionCookie(request)) return NextResponse.next();
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/settings/:path*",
    "/admin/:path*",
    "/manager/:path*",
    "/tasks/:path*",
    "/report/:path*",
    "/reports/:path*",
    "/issues/:path*",
  ],
};
