import { describe, expect, it } from "vitest";
import { PERMISSIONS, ROLES, ROLE_PERMISSIONS, hasPermission, isRole } from "@/domain/roles";

describe("role permissions", () => {
  it("defines the four required roles", () => {
    expect([...ROLES]).toEqual(["admin", "department_manager", "maintenance_staff", "citizen"]);
  });

  it("lets citizens report issues but not verify, assign or close them", () => {
    expect(hasPermission("citizen", "issues:create")).toBe(true);
    expect(hasPermission("citizen", "issues:verify")).toBe(false);
    expect(hasPermission("citizen", "issues:assign")).toBe(false);
    expect(hasPermission("citizen", "issues:close")).toBe(false);
  });

  it("lets maintenance staff update assigned tasks but not assign work or close issues", () => {
    expect(hasPermission("maintenance_staff", "tasks:update_assigned")).toBe(true);
    expect(hasPermission("maintenance_staff", "tasks:assign")).toBe(false);
    expect(hasPermission("maintenance_staff", "issues:close")).toBe(false);
  });

  it("keeps user and department administration with the admin role", () => {
    expect(hasPermission("admin", "users:manage")).toBe(true);
    expect(hasPermission("admin", "departments:manage")).toBe(true);
    expect(hasPermission("department_manager", "users:manage")).toBe(false);
    expect(hasPermission("department_manager", "departments:manage")).toBe(false);
  });

  it("scopes managers to department-level views and analytics", () => {
    expect(hasPermission("department_manager", "issues:view_department")).toBe(true);
    expect(hasPermission("department_manager", "issues:view_all")).toBe(false);
    expect(hasPermission("department_manager", "analytics:view_all")).toBe(false);
  });

  it("only lists known permissions and has no duplicates", () => {
    for (const role of ROLES) {
      const granted = ROLE_PERMISSIONS[role];
      expect(new Set(granted).size).toBe(granted.length);
      for (const permission of granted) expect(PERMISSIONS).toContain(permission);
    }
  });

  it("recognises valid roles only", () => {
    expect(isRole("admin")).toBe(true);
    expect(isRole("superuser")).toBe(false);
    expect(isRole(undefined)).toBe(false);
  });
});
