import { describe, expect, it } from "vitest";
import {
  DEPARTMENT_CODES,
  DEPARTMENT_DEFINITIONS,
  getDefaultDepartmentCode,
} from "@/domain/department";
import { ISSUE_CATEGORIES, formatReferenceCode } from "@/domain/issue";

describe("departments", () => {
  it("defines at least five departments with unique codes", () => {
    expect(DEPARTMENT_DEFINITIONS.length).toBeGreaterThanOrEqual(5);
    expect(new Set(DEPARTMENT_DEFINITIONS.map((d) => d.code)).size).toBe(DEPARTMENT_DEFINITIONS.length);
  });

  it("routes every issue category to exactly one known department", () => {
    for (const category of ISSUE_CATEGORIES) {
      const owners = DEPARTMENT_DEFINITIONS.filter((d) => d.categories.includes(category));
      expect(owners).toHaveLength(1);
      expect(DEPARTMENT_CODES).toContain(getDefaultDepartmentCode(category));
    }
  });
});

describe("reference codes", () => {
  it("pads the sequence to six digits", () => {
    expect(formatReferenceCode(1)).toBe("CW-000001");
    expect(formatReferenceCode(4821)).toBe("CW-004821");
  });
});
