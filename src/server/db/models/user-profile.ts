import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { ROLES } from "@/domain/roles";

/**
 * Application-side profile for every person. Credentials live in the auth
 * system (added in the authentication phase) and link here through authUserId.
 * Sample people have no authUserId because they cannot sign in.
 */
const userProfileSchema = new Schema(
  {
    authUserId: { type: String, default: undefined },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, lowercase: true, trim: true, unique: true },
    role: { type: String, enum: [...ROLES], required: true },
    departmentId: { type: Schema.Types.ObjectId, ref: "Department", default: null },
    active: { type: Boolean, default: true },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true, collection: "user_profiles" },
);

// Unique only when present, so many sample profiles can omit it.
userProfileSchema.index({ authUserId: 1 }, { unique: true, partialFilterExpression: { authUserId: { $type: "string" } } });
userProfileSchema.index({ role: 1, departmentId: 1, active: 1 });

export type UserProfile = InferSchemaType<typeof userProfileSchema>;

export const UserProfileModel =
  (models.UserProfile as Model<UserProfile> | undefined) ??
  model<UserProfile>("UserProfile", userProfileSchema);
