import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { ISSUE_CATEGORIES, ISSUE_PRIORITIES, ISSUE_STATUSES } from "@/domain/issue";
import { pointSchema } from "./location";

const attachmentSchema = new Schema(
  {
    url: { type: String, required: true },
    kind: { type: String, enum: ["report", "completion"], required: true },
    contentType: { type: String, required: true },
    sizeBytes: { type: Number, required: true, min: 1 },
    uploadedBy: { type: Schema.Types.ObjectId, ref: "UserProfile", required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: true },
);

const issueSchema = new Schema(
  {
    referenceNumber: { type: Number, required: true, unique: true },
    title: { type: String, required: true, trim: true, minlength: 5, maxlength: 140 },
    description: { type: String, required: true, trim: true, minlength: 10, maxlength: 4000 },
    category: { type: String, enum: [...ISSUE_CATEGORIES], required: true },
    priority: { type: String, enum: [...ISSUE_PRIORITIES], default: "normal", required: true },
    status: { type: String, enum: [...ISSUE_STATUSES], default: "submitted", required: true },
    departmentId: { type: Schema.Types.ObjectId, ref: "Department", required: true },
    reporterId: { type: Schema.Types.ObjectId, ref: "UserProfile", required: true },
    assigneeId: { type: Schema.Types.ObjectId, ref: "UserProfile", default: null },
    locationId: { type: Schema.Types.ObjectId, ref: "Location", default: null },
    address: { type: String, required: true, trim: true, maxlength: 300 },
    area: { type: String, trim: true, maxlength: 120, default: "" },
    location: { type: pointSchema, required: true },
    attachments: { type: [attachmentSchema], default: [] },
    verifiedAt: { type: Date },
    resolvedAt: { type: Date },
    closedAt: { type: Date },
    isSample: { type: Boolean, default: false },
  },
  { timestamps: true, collection: "issues" },
);

// Indexes follow the planned queries: department queues, own reports,
// assigned work, filters, nearby search and full-text search.
issueSchema.index({ departmentId: 1, status: 1, createdAt: -1 });
issueSchema.index({ reporterId: 1, createdAt: -1 });
issueSchema.index({ assigneeId: 1, status: 1 });
issueSchema.index({ status: 1, priority: 1, createdAt: -1 });
issueSchema.index({ category: 1, createdAt: -1 });
issueSchema.index({ area: 1 });
issueSchema.index({ location: "2dsphere" });
issueSchema.index({ title: "text", description: "text", address: "text" });

export type Issue = InferSchemaType<typeof issueSchema>;

export const IssueModel = (models.Issue as Model<Issue> | undefined) ?? model<Issue>("Issue", issueSchema);
