export function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Recognises a pasted reference such as "CW-000042", "cw 42" or "42" and returns
 * its number, so searching by reference finds exactly that report.
 */
export function parseReferenceQuery(query: string): number | null {
  const match = /^(?:cw[\s-]*)?0*(\d{1,9})$/i.exec(query.trim());
  if (!match?.[1]) return null;
  const value = Number(match[1]);
  return value > 0 ? value : null;
}
