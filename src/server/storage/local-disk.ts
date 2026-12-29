import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { ImageStorage, StoredImage } from "./types";

const ROOT = path.join(process.cwd(), ".uploads");

/** Keys are generated here, so anything else is rejected before touching the disk. */
const KEY_PATTERN = /^[a-f0-9-]{36}\.(jpg|png|webp)$/;

export const localDiskStorage: ImageStorage = {
  async save({ bytes, extension }): Promise<StoredImage> {
    await mkdir(ROOT, { recursive: true });
    const key = `${randomUUID()}.${extension}`;
    await writeFile(path.join(ROOT, key), bytes);
    return { key, url: `/api/v1/uploads/${key}` };
  },
};

export async function readLocalImage(key: string): Promise<Uint8Array | null> {
  if (!KEY_PATTERN.test(key)) return null;
  try {
    return await readFile(path.join(ROOT, key));
  } catch {
    return null;
  }
}

export function isLocalImageKey(key: string): boolean {
  return KEY_PATTERN.test(key);
}
