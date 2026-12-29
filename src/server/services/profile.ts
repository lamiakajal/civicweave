import "server-only";
import { Types } from "mongoose";
import { connectToDatabase } from "@/server/db/connection";
import { DepartmentModel } from "@/server/db/models/department";
import { UserProfileModel } from "@/server/db/models/user-profile";
import type { CurrentUser } from "@/server/auth/types";

export interface ProfileView {
  id: string;
  name: string;
  email: string;
  role: CurrentUser["role"];
  departmentName: string | null;
}

export async function getProfileView(user: CurrentUser): Promise<ProfileView> {
  let departmentName: string | null = null;
  if (user.departmentId) {
    await connectToDatabase();
    const department = await DepartmentModel.findById(user.departmentId).select("name").lean();
    departmentName = department?.name ?? null;
  }
  return { id: user.id, name: user.name, email: user.email, role: user.role, departmentName };
}

/** A person can only ever update their own display name here. */
export async function updateOwnName(user: CurrentUser, name: string): Promise<void> {
  await connectToDatabase();
  await UserProfileModel.updateOne({ _id: new Types.ObjectId(user.id) }, { $set: { name } });
}
