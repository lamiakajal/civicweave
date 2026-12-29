export const ROLES = ["admin", "department_manager", "maintenance_staff", "citizen"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  admin: "Admin",
  department_manager: "Department Manager",
  maintenance_staff: "Maintenance Staff",
  citizen: "Citizen",
};

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  admin: "Manages users, departments and system settings, and monitors city-wide analytics.",
  department_manager:
    "Verifies reports, sets priority and assigns work for their own department's team.",
  maintenance_staff:
    "Works the tasks assigned to them, adds notes and completion photos, and reports progress.",
  citizen: "Reports infrastructure problems and follows each report through to resolution.",
};

export const PERMISSIONS = [
  "users:manage",
  "departments:manage",
  "config:manage",
  "team:manage",
  "team:view_workload",
  "issues:create",
  "issues:view_own",
  "issues:view_department",
  "issues:view_all",
  "issues:verify",
  "issues:prioritize",
  "issues:assign",
  "issues:close",
  "tasks:assign",
  "tasks:review",
  "tasks:view_assigned",
  "tasks:update_assigned",
  "feedback:submit",
  "analytics:view_all",
  "analytics:view_department",
] as const;
export type Permission = (typeof PERMISSIONS)[number];

/**
 * Role-level capabilities only. Scope rules (own reports, own department,
 * assigned tasks) depend on data and are enforced by the server services.
 */
export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  admin: [
    "users:manage",
    "departments:manage",
    "config:manage",
    "team:manage",
    "team:view_workload",
    "issues:view_all",
    "issues:verify",
    "issues:prioritize",
    "issues:assign",
    "issues:close",
    "tasks:assign",
    "tasks:review",
    "analytics:view_all",
    "analytics:view_department",
  ],
  department_manager: [
    "team:view_workload",
    "issues:view_department",
    "issues:verify",
    "issues:prioritize",
    "issues:assign",
    "issues:close",
    "tasks:assign",
    "tasks:review",
    "analytics:view_department",
  ],
  maintenance_staff: ["tasks:view_assigned", "tasks:update_assigned"],
  citizen: ["issues:create", "issues:view_own", "feedback:submit"],
};

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}

export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}
