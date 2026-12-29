import "server-only";
import mongoose from "mongoose";
import { getServerEnv } from "@/server/config/env";

interface ConnectionCache {
  promise: Promise<typeof mongoose> | null;
}

// Next.js reloads modules in development and serverless instances are reused,
// so the connection is cached on globalThis to avoid opening a new one per request.
const globalCache = globalThis as typeof globalThis & { __civicweaveMongo?: ConnectionCache };
const cache: ConnectionCache = (globalCache.__civicweaveMongo ??= { promise: null });

export async function connectToDatabase(): Promise<typeof mongoose> {
  const { MONGODB_URI, MONGODB_DB_NAME } = getServerEnv();
  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is not configured. Copy .env.example to .env.local and set it.");
  }
  cache.promise ??= mongoose.connect(MONGODB_URI, {
    dbName: MONGODB_DB_NAME,
    bufferCommands: false,
    serverSelectionTimeoutMS: 8000,
  });
  try {
    return await cache.promise;
  } catch (error) {
    // Let the next request retry instead of caching a failed attempt forever.
    cache.promise = null;
    throw error;
  }
}
