import { describe, expect, it } from "vitest";
import { resolveProfileAction } from "@/server/auth/profile-link";

describe("resolveProfileAction", () => {
  it("uses the profile already linked to the account", () => {
    expect(
      resolveProfileAction({ byAuthUserId: { id: "p1", authUserId: "a1" }, byEmail: { id: "p1", authUserId: "a1" } }),
    ).toEqual({ action: "use", profileId: "p1" });
  });

  it("creates a new profile for a brand-new account", () => {
    expect(resolveProfileAction({ byAuthUserId: null, byEmail: null })).toEqual({ action: "create" });
  });

  it("never links an account to an existing profile that only shares its email", () => {
    expect(resolveProfileAction({ byAuthUserId: null, byEmail: { id: "staff-profile", authUserId: null } })).toEqual({
      action: "conflict",
    });
    expect(
      resolveProfileAction({ byAuthUserId: null, byEmail: { id: "p9", authUserId: "someone-else" } }),
    ).toEqual({ action: "conflict" });
  });
});
