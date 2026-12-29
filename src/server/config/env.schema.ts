import { z } from "zod";

export const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  MONGODB_URI: z
    .string()
    .regex(/^mongodb(\+srv)?:\/\//, "must start with mongodb:// or mongodb+srv://")
    .optional(),
  MONGODB_DB_NAME: z.string().min(1).default("civicweave"),
  BETTER_AUTH_SECRET: z.string().min(32, "must be at least 32 characters").optional(),
  BETTER_AUTH_URL: z.string().url().optional(),
  // Optional. Enables photo storage on Vercel Blob; without it, development uses local disk.
  BLOB_READ_WRITE_TOKEN: z.string().min(1).optional(),
  // Optional. Shared password of the demo accounts; shown to visitors by design.
  NEXT_PUBLIC_DEMO_PASSWORD: z.string().min(12, "must be at least 12 characters").optional(),
  // Optional: where the sample data is scattered. Defaults live in the seed generator.
  SEED_CENTER_LAT: z.coerce.number().min(-90).max(90).optional(),
  SEED_CENTER_LNG: z.coerce.number().min(-180).max(180).optional(),
  SEED_RADIUS_KM: z.coerce.number().min(0.5).max(50).optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

/**
 * Validates raw environment variables. Blank values (e.g. `MONGODB_URI=`) count
 * as unset. Error messages list field names and rules only, never the values,
 * so a bad secret cannot leak into logs.
 */
export function parseServerEnv(raw: Record<string, string | undefined>): ServerEnv {
  const cleaned = Object.fromEntries(
    Object.entries(raw).map(([key, value]) => [key, value === "" ? undefined : value]),
  );
  const result = serverEnvSchema.safeParse(cleaned);
  if (!result.success) {
    const problems = result.error.issues
      .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid environment configuration (${problems})`);
  }
  return result.data;
}
