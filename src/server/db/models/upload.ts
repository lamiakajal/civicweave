import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

/**
 * Every stored photo is recorded here at upload time. A report can only attach
 * uploads that belong to its author and are still unattached, so a client can
 * never point a report at an arbitrary URL.
 */
const uploadSchema = new Schema(
  {
    uploaderId: { type: Schema.Types.ObjectId, ref: "UserProfile", required: true },
    key: { type: String, required: true },
    url: { type: String, required: true },
    contentType: { type: String, required: true },
    sizeBytes: { type: Number, required: true, min: 1 },
    attachedIssueId: { type: Schema.Types.ObjectId, ref: "Issue", default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: "uploads" },
);

uploadSchema.index({ uploaderId: 1, attachedIssueId: 1, createdAt: -1 });

export type Upload = InferSchemaType<typeof uploadSchema>;

export const UploadModel = (models.Upload as Model<Upload> | undefined) ?? model<Upload>("Upload", uploadSchema);
