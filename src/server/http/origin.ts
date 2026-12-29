const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export function isMutatingMethod(method: string): boolean {
  return MUTATING_METHODS.has(method.toUpperCase());
}

/**
 * Defense in depth against cross-site requests that ride on a signed-in cookie.
 * Browsers always send Origin on cross-origin and on same-origin unsafe requests;
 * a missing header means a non-browser client, which carries no ambient cookies.
 */
export function isSameOrigin(originHeader: string | null, requestUrl: string): boolean {
  if (!originHeader) return true;
  try {
    return new URL(originHeader).host === new URL(requestUrl).host;
  } catch {
    return false;
  }
}
