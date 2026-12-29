import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const feedbackSchema = new Schema(
  {
    issueId: { type: Schema.Types.ObjectId, ref: "Issue", required: true },
    citizenId: { type: Schema.Types.ObjectId, ref: "UserProfile", required: true },
    departmentId: { type: Schema.Types.ObjectId, ref: "Department", required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true, maxlength: 1000 },
  },
  { timestamps: true, collection: "feedback" },
);

// One piece of feedback per issue.
feedbackSchema.index({ issueId: 1 }, { unique: true });
feedbackSchema.index({ departmentId: 1, createdAt: -1 });

export type Feedback = InferSchemaType<typeof feedbackSchema>;

export const FeedbackModel =
  (models.Feedback as Model<Feedback> | undefined) ?? model<Feedback>("Feedback", feedbackSchema);
