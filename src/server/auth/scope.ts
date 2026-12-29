import type { CurrentUser } from "./types";

/**
 * Which issues a person may see. Services translate this into the database
 * filter, so every query is scoped on the server no matter what the UI shows.
 */
export type IssueScope =
  | { kind: "all" }
  | { kind: "reporter"; profileId: string }
  | { kind: "department"; departmentId: string }
  | { kind: "assignee"; profileId: string }
  | { kind: "none" };

export function getIssueScope(user: Pick<CurrentUser, "id" | "role" | "departmentId" | "active">): IssueScope {
  if (!user.active) return { kind: "none" };
  switch (user.role) {
    case "admin":
      return { kind: "all" };
    case "department_manager":
      return user.departmentId ? { kind: "department", departmentId: user.departmentId } : { kind: "none" };
    case "maintenance_staff":
      return { kind: "assignee", profileId: user.id };
    case "citizen":
      return { kind: "reporter", profileId: user.id };
    default:
      return { kind: "none" };
  }
}
