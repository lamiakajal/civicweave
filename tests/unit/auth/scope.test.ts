import { describe, expect, it } from "vitest";
import { getIssueScope } from "@/server/auth/scope";

const base = { id: "u1", departmentId: null as string | null, active: true };

describe("getIssueScope", () => {
  it("lets admins see everything", () => {
    expect(getIssueScope({ ...base, role: "admin" })).toEqual({ kind: "all" });
  });

  it("limits citizens to their own reports", () => {
    expect(getIssueScope({ ...base, role: "citizen" })).toEqual({ kind: "reporter", profileId: "u1" });
  });

  it("limits staff to issues assigned to them", () => {
    expect(getIssueScope({ ...base, role: "maintenance_staff" })).toEqual({ kind: "assignee", profileId: "u1" });
  });

  it("limits managers to their own department", () => {
    expect(getIssueScope({ ...base, role: "department_manager", departmentId: "d1" })).toEqual({
      kind: "department",
      departmentId: "d1",
    });
  });

  it("gives a manager without a department no access", () => {
    expect(getIssueScope({ ...base, role: "department_manager" })).toEqual({ kind: "none" });
  });

  it("gives deactivated accounts no access", () => {
    expect(getIssueScope({ ...base, role: "admin", active: false })).toEqual({ kind: "none" });
  });
});
