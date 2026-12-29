import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { TASK_STATUSES } from "@/domain/task";

const taskNoteSchema = new Schema(
  {
    authorId: { type: Schema.Types.ObjectId, ref: "UserProfile", required: true },
    text: { type: String, required: true, trim: true, maxlength: 1000 },
    internal: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true },
);

const taskSchema = new Schema(
  {
    issueId: { type: Schema.Types.ObjectId, ref: "Issue", required: true },
    departmentId: { type: Schema.Types.ObjectId, ref: "Department", required: true },
    assigneeId: { type: Schema.Types.ObjectId, ref: "UserProfile", required: true },
    assignedById: { type: Schema.Types.ObjectId, ref: "UserProfile", required: true },
    status: { type: String, enum: [...TASK_STATUSES], default: "assigned", required: true },
    assignedAt: { type: Date, default: Date.now },
    dueAt: { type: Date },
    completedAt: { type: Date },
    notes: { type: [taskNoteSchema], default: [] },
  },
  { timestamps: true, collection: "tasks" },
);

taskSchema.index({ assigneeId: 1, status: 1 });
taskSchema.index({ departmentId: 1, status: 1 });
taskSchema.index({ issueId: 1 });

export type Task = InferSchemaType<typeof taskSchema>;

export const TaskModel = (models.Task as Model<Task> | undefined) ?? model<Task>("Task", taskSchema);
