import type { Role } from "@/domain/roles";

/**
 * Sample accounts for the demo environment. The emails use a reserved ".test"
 * domain. Their shared password comes from NEXT_PUBLIC_DEMO_PASSWORD and is
 * visible to every visitor by design, so it must only protect sample data.
 */
export const DEMO_ACCOUNTS: readonly { role: Role; label: string; email: string }[] = [
  { role: "citizen", label: "Citizen", email: "citizen.demo@sample.civicweave.test" },
  { role: "maintenance_staff", label: "Maintenance Staff", email: "staff.demo@sample.civicweave.test" },
  { role: "department_manager", label: "Department Manager", email: "manager.demo@sample.civicweave.test" },
  { role: "admin", label: "Admin", email: "admin.demo@sample.civicweave.test" },
];

export const DEMO_EMAILS = {
  admin: "admin.demo@sample.civicweave.test",
  manager: "manager.demo@sample.civicweave.test",
  staff: "staff.demo@sample.civicweave.test",
  citizen: "citizen.demo@sample.civicweave.test",
} as const;
