import "server-only";
import { Types } from "mongoose";
import type { IssueScope } from "@/server/auth/scope";

/** Translates a role-level scope into a database filter. null means no access. */
export function scopeToFilter(scope: IssueScope): Record<string, unknown> | null {
  switch (scope.kind) {
    case "all":
      return {};
    case "reporter":
      return { reporterId: new Types.ObjectId(scope.profileId) };
    case "department":
      return { departmentId: new Types.ObjectId(scope.departmentId) };
    case "assignee":
      return { assigneeId: new Types.ObjectId(scope.profileId) };
    default:
      return null;
  }
}
