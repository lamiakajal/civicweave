import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import type { Db } from "mongodb";

export interface CreateAuthOptions {
  secret: string;
  baseURL: string;
  trustedOrigins?: string[];
}

/**
 * Builds the authentication instance. It is a plain factory (no server-only
 * guard) so the demo-account script can use exactly the same configuration as
 * the running app.
 *
 * The role is deliberately NOT stored on the auth account. Authorization reads
 * it from the application profile, so there is one source of truth and a
 * sign-up request can never choose its own role.
 */
export function createAuth(db: Db, options: CreateAuthOptions) {
  return betterAuth({
    database: mongodbAdapter(db),
    secret: options.secret,
    baseURL: options.baseURL,
    trustedOrigins: [options.baseURL, ...(options.trustedOrigins ?? [])],
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      autoSignIn: true,
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
    },
    rateLimit: {
      // Enabled by default in production; stored in the database so limits hold
      // across serverless instances.
      storage: "database",
      window: 60,
      max: 60,
      customRules: {
        "/sign-in/email": { window: 60, max: 5 },
        "/sign-up/email": { window: 60, max: 5 },
        "/change-password": { window: 60, max: 5 },
      },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
