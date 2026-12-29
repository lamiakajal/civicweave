import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { DEPARTMENT_CODES } from "@/domain/department";

const departmentSchema = new Schema(
  {
    code: { type: String, enum: [...DEPARTMENT_CODES], required: true, unique: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 500, default: "" },
    managerId: { type: Schema.Types.ObjectId, ref: "UserProfile", default: null },
    // Departments are deactivated, never deleted, so old issues keep their history.
    active: { type: Boolean, default: true },
  },
  { timestamps: true, collection: "departments" },
);

export type Department = InferSchemaType<typeof departmentSchema>;

export const DepartmentModel =
  (models.Department as Model<Department> | undefined) ?? model<Department>("Department", departmentSchema);
