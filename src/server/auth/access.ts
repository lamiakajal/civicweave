import { hasPermission, type Permission, type Role } from "@/domain/roles";
import type { CurrentUser } from "./types";

export interface AccessRequirement {
  /** The role must grant this permission. */
  permission?: Permission;
  /** Alternatively (or additionally), the role must be one of these. */
  roles?: readonly Role[];
}

export type AccessDecision =
  | { allowed: true }
  | { allowed: false; reason: "unauthenticated" | "forbidden" };

/**
 * The single place that decides whether a person may perform an action at role
 * level. Ownership, department and assignment scope are checked afterwards by
 * the service that touches the data.
 */
export function evaluateAccess(
  user: Pick<CurrentUser, "role" | "active"> | null,
  requirement: AccessRequirement = {},
): AccessDecision {
  if (!user) return { allowed: false, reason: "unauthenticated" };
  if (!user.active) return { allowed: false, reason: "forbidden" };
  if (requirement.roles && !requirement.roles.includes(user.role)) {
    return { allowed: false, reason: "forbidden" };
  }
  if (requirement.permission && !hasPermission(user.role, requirement.permission)) {
    return { allowed: false, reason: "forbidden" };
  }
  return { allowed: true };
}
