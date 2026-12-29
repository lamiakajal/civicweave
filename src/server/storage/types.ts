import type { AllowedImageType } from "@/domain/attachments";

export interface StoredImage {
  /** Identifier within the storage backend. */
  key: string;
  /** URL the browser can load the image from. */
  url: string;
}

export interface ImageStorage {
  save(input: { bytes: Uint8Array; contentType: AllowedImageType; extension: string }): Promise<StoredImage>;
}

export class StorageNotConfiguredError extends Error {
  constructor() {
    super("Photo storage is not configured on this server.");
  }
}
