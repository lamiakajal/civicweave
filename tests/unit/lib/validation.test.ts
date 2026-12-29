import { describe, expect, it } from "vitest";
import { changePasswordSchema, profileSchema, signInSchema, signUpSchema } from "@/lib/validation/auth";
import { validate } from "@/lib/validation/form";

describe("sign-up validation", () => {
  const valid = { name: "Amara Costa", email: "Amara@Example.com ", password: "correct horse", confirmPassword: "correct horse" };

  it("accepts valid input and normalizes the email", () => {
    const result = validate(signUpSchema, valid);
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.email).toBe("amara@example.com");
  });

  it("reports one message per field", () => {
    const result = validate(signUpSchema, { name: "A", email: "nope", password: "short", confirmPassword: "" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(Object.keys(result.errors).sort()).toEqual(["confirmPassword", "email", "name", "password"]);
    }
  });

  it("requires matching passwords", () => {
    const result = validate(signUpSchema, { ...valid, confirmPassword: "different one" });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.errors.confirmPassword).toBe("Passwords do not match.");
  });
});

describe("other schemas", () => {
  it("requires a password on sign-in", () => {
    expect(validate(signInSchema, { email: "a@b.co", password: "" }).success).toBe(false);
  });

  it("limits display names", () => {
    expect(validate(profileSchema, { name: "  Li  " }).success).toBe(true);
    expect(validate(profileSchema, { name: "x".repeat(81) }).success).toBe(false);
  });

  it("rejects reusing the current password", () => {
    const result = validate(changePasswordSchema, {
      currentPassword: "old password 1",
      newPassword: "old password 1",
      confirmPassword: "old password 1",
    });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.errors.newPassword).toMatch(/different/);
  });
});
