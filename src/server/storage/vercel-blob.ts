import "server-only";
import { put } from "@vercel/blob";
import type { ImageStorage, StoredImage } from "./types";

/** Production storage. The token is read from BLOB_READ_WRITE_TOKEN by the SDK. */
export const vercelBlobStorage: ImageStorage = {
  async save({ bytes, contentType, extension }): Promise<StoredImage> {
    const blob = await put(`reports/photo.${extension}`, Buffer.from(bytes), {
      access: "public",
      contentType,
      // A random suffix makes the public URL unguessable.
      addRandomSuffix: true,
    });
    return { key: blob.pathname, url: blob.url };
  },
};
