/**
 * Accepts only same-site paths for post-login redirects. Anything that could
 * leave the site (absolute URLs, protocol-relative "//host", backslashes) falls
 * back to the default.
 */
export function safeRedirectPath(value: string | null | undefined, fallback = "/dashboard"): string {
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return fallback;
  if (/[\u0000-\u001f]/.test(value)) return fallback;
  return value;
}
