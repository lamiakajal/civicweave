import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { ISSUE_STATUSES } from "@/domain/issue";
import { ROLES } from "@/domain/roles";

/**
 * Append-only audit trail. Entries are never updated or deleted; the actor's
 * role is stored as it was at the time of the change.
 */
const statusHistorySchema = new Schema(
  {
    issueId: { type: Schema.Types.ObjectId, ref: "Issue", required: true },
    fromStatus: { type: String, enum: [...ISSUE_STATUSES], default: null },
    toStatus: { type: String, enum: [...ISSUE_STATUSES], required: true },
    actorId: { type: Schema.Types.ObjectId, ref: "UserProfile", required: true },
    actorRole: { type: String, enum: [...ROLES], required: true },
    note: { type: String, trim: true, maxlength: 1000 },
    // Internal notes are for staff only and must never reach the citizen timeline.
    internal: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: "status_history" },
);

statusHistorySchema.index({ issueId: 1, createdAt: 1 });
statusHistorySchema.index({ actorId: 1, createdAt: -1 });

export type StatusHistory = InferSchemaType<typeof statusHistorySchema>;

export const StatusHistoryModel =
  (models.StatusHistory as Model<StatusHistory> | undefined) ??
  model<StatusHistory>("StatusHistory", statusHistorySchema);
