import "server-only";
import { Types } from "mongoose";
import {
  IMAGE_EXTENSIONS,
  MAX_ATTACHMENTS,
  MAX_IMAGE_BYTES,
} from "@/domain/attachments";
import type { CurrentUser } from "@/server/auth/types";
import { connectToDatabase } from "@/server/db/connection";
import { UploadModel } from "@/server/db/models/upload";
import { getImageStorage, StorageNotConfiguredError } from "@/server/storage";
import { detectImageType } from "@/server/uploads/image-type";
import { ServiceError } from "./errors";

const MAX_UPLOADS_PER_HOUR = 30;
const MAX_UNATTACHED = MAX_ATTACHMENTS * 3;

export interface UploadResult {
  id: string;
  url: string;
  contentType: string;
  sizeBytes: number;
}

export async function saveUpload(user: CurrentUser, file: File): Promise<UploadResult> {
  if (file.size === 0) throw new ServiceError("validation_failed", "The file is empty.");
  if (file.size > MAX_IMAGE_BYTES) {
    throw new ServiceError("validation_failed", `Photos must be ${MAX_IMAGE_BYTES / 1024 / 1024} MB or smaller.`);
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const contentType = detectImageType(bytes);
  if (!contentType) {
    throw new ServiceError("validation_failed", "Only JPEG, PNG and WebP photos are accepted.");
  }

  await connectToDatabase();
  const uploaderId = new Types.ObjectId(user.id);
  const [lastHour, unattached] = await Promise.all([
    UploadModel.countDocuments({ uploaderId, createdAt: { $gte: new Date(Date.now() - 3_600_000) } }),
    UploadModel.countDocuments({ uploaderId, attachedIssueId: null }),
  ]);
  if (lastHour >= MAX_UPLOADS_PER_HOUR || unattached >= MAX_UNATTACHED) {
    throw new ServiceError("rate_limited", "You have uploaded a lot of photos recently. Please try again later.");
  }

  let stored;
  try {
    stored = await getImageStorage().save({ bytes, contentType, extension: IMAGE_EXTENSIONS[contentType] });
  } catch (error) {
    if (error instanceof StorageNotConfiguredError) {
      throw new ServiceError("service_unavailable", "Photo uploads are not available right now.");
    }
    throw error;
  }

  const record = await UploadModel.create({
    uploaderId,
    key: stored.key,
    url: stored.url,
    contentType,
    sizeBytes: bytes.length,
  });
  return { id: record._id.toString(), url: stored.url, contentType, sizeBytes: bytes.length };
}
