import { describe, expect, it } from "vitest";
import { ROLES, type Role } from "@/domain/roles";
import { evaluateAccess } from "@/server/auth/access";

const user = (role: Role, active = true) => ({ role, active });

describe("evaluateAccess", () => {
  it("rejects anonymous visitors as unauthenticated", () => {
    expect(evaluateAccess(null, { permission: "issues:create" })).toEqual({
      allowed: false,
      reason: "unauthenticated",
    });
  });

  it("rejects deactivated accounts even when the role would allow the action", () => {
    expect(evaluateAccess(user("admin", false), { permission: "users:manage" })).toEqual({
      allowed: false,
      reason: "forbidden",
    });
  });

  it("allows an action only for roles holding the permission", () => {
    for (const role of ROLES) {
      const decision = evaluateAccess(user(role), { permission: "issues:verify" });
      expect(decision.allowed).toBe(role === "admin" || role === "department_manager");
    }
  });

  it("enforces an explicit role list", () => {
    expect(evaluateAccess(user("citizen"), { roles: ["admin"] })).toEqual({
      allowed: false,
      reason: "forbidden",
    });
    expect(evaluateAccess(user("admin"), { roles: ["admin"] })).toEqual({ allowed: true });
  });

  it("allows any active signed-in user when nothing specific is required", () => {
    expect(evaluateAccess(user("citizen"))).toEqual({ allowed: true });
  });

  it("requires both the role list and the permission when both are given", () => {
    const requirement = { roles: ["department_manager", "admin"] as Role[], permission: "users:manage" as const };
    expect(evaluateAccess(user("department_manager"), requirement).allowed).toBe(false);
    expect(evaluateAccess(user("admin"), requirement).allowed).toBe(true);
  });
});
