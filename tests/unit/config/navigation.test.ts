import { describe, expect, it } from "vitest";
import { getAppNav } from "@/config/navigation";
import { ROLES } from "@/domain/roles";
import { canViewInternalNotes } from "@/domain/issue";

describe("application navigation", () => {
  it("offers reporting only to roles allowed to report", () => {
    for (const role of ROLES) {
      const hasReport = getAppNav(role).some((item) => item.href === "/report/new");
      expect(hasReport).toBe(role === "citizen");
    }
  });

  it("always includes the dashboard and profile settings", () => {
    for (const role of ROLES) {
      const hrefs = getAppNav(role).map((item) => item.href);
      expect(hrefs).toContain("/dashboard");
      expect(hrefs).toContain("/settings");
    }
  });

  it("labels the reports page by role", () => {
    const label = (role: (typeof ROLES)[number]) => getAppNav(role).find((i) => i.href === "/reports")?.label;
    expect(label("citizen")).toBe("My reports");
    expect(label("admin")).toBe("All reports");
  });
});

describe("internal notes", () => {
  it("hides internal notes from citizens only", () => {
    expect(canViewInternalNotes("citizen")).toBe(false);
    expect(canViewInternalNotes("maintenance_staff")).toBe(true);
    expect(canViewInternalNotes("department_manager")).toBe(true);
    expect(canViewInternalNotes("admin")).toBe(true);
  });
});
