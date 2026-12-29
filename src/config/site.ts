/** Strips trailing slashes so URL joins stay predictable. */
export function normalizeBaseUrl(url: string): string {
  return url.trim().replace(/\/+$/, "");
}

function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_APP_URL;
  if (explicit) return normalizeBaseUrl(explicit);
  // Vercel exposes the production hostname without a protocol.
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercelHost) return normalizeBaseUrl(`https://${vercelHost}`);
  return "http://localhost:3000";
}

export const siteUrl = resolveSiteUrl();

/** Locale and time zone are configuration, not assumptions baked into the data model. */
export const regional = {
  locale: "en",
  timeZone: "UTC",
  sampleCityLabel: "Sample City",
} as const;
