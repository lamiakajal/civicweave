import "server-only";
import { getServerEnv } from "@/server/config/env";
import { localDiskStorage } from "./local-disk";
import { StorageNotConfiguredError, type ImageStorage } from "./types";
import { vercelBlobStorage } from "./vercel-blob";

/**
 * Vercel Blob when a token is set. Local disk only in development, so a
 * production deployment without storage fails clearly instead of losing files.
 */
export function getImageStorage(): ImageStorage {
  const env = getServerEnv();
  if (env.BLOB_READ_WRITE_TOKEN) return vercelBlobStorage;
  if (env.NODE_ENV !== "production") return localDiskStorage;
  throw new StorageNotConfiguredError();
}

export { StorageNotConfiguredError };
