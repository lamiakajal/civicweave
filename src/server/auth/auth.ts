import "server-only";
import { MongoClient } from "mongodb";
import { getServerEnv } from "@/server/config/env";
import { createAuth, type Auth } from "./create-auth";

export class AuthConfigError extends Error {}

interface AuthCache {
  auth?: Auth;
}

// One instance (and one database client) per server process, kept across
// development reloads and warm serverless invocations.
const globalCache = globalThis as typeof globalThis & { __civicweaveAuth?: AuthCache };
const cache: AuthCache = (globalCache.__civicweaveAuth ??= {});

export function getAuth(): Auth {
  if (cache.auth) return cache.auth;

  const env = getServerEnv();
  if (!env.MONGODB_URI || !env.BETTER_AUTH_SECRET) {
    throw new AuthConfigError("MONGODB_URI and BETTER_AUTH_SECRET must be set to use authentication.");
  }

  // The driver connects on first use, so creating the client here is cheap.
  const client = new MongoClient(env.MONGODB_URI);
  cache.auth = createAuth(client.db(env.MONGODB_DB_NAME), {
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL ?? env.NEXT_PUBLIC_APP_URL,
  });
  return cache.auth;
}
