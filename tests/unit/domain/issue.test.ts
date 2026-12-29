import { describe, expect, it } from "vitest";
import {
  ISSUE_STATUSES,
  canTransition,
  getAvailableTransitions,
  getTransition,
  isTerminalStatus,
} from "@/domain/issue";

describe("issue workflow", () => {
  it("keeps the status order from the assignment brief", () => {
    expect([...ISSUE_STATUSES]).toEqual([
      "submitted",
      "under_review",
      "assigned",
      "in_progress",
      "resolved",
      "closed",
    ]);
  });

  it("allows managers to walk an issue through the whole workflow", () => {
    for (let i = 0; i < ISSUE_STATUSES.length - 1; i += 1) {
      const from = ISSUE_STATUSES[i]!;
      const to = ISSUE_STATUSES[i + 1]!;
      expect(canTransition(from, to, "department_manager")).toBe(true);
    }
  });

  it("does not allow skipping steps", () => {
    expect(canTransition("submitted", "assigned", "admin")).toBe(false);
    expect(canTransition("under_review", "resolved", "admin")).toBe(false);
    expect(canTransition("submitted", "closed", "admin")).toBe(false);
  });

  it("never lets citizens change a status", () => {
    for (const from of ISSUE_STATUSES) {
      expect(getAvailableTransitions(from, "citizen")).toEqual([]);
    }
  });

  it("lets staff start work and resolve, but not review, assign or close", () => {
    expect(canTransition("assigned", "in_progress", "maintenance_staff")).toBe(true);
    expect(canTransition("in_progress", "resolved", "maintenance_staff")).toBe(true);
    expect(canTransition("submitted", "under_review", "maintenance_staff")).toBe(false);
    expect(canTransition("under_review", "assigned", "maintenance_staff")).toBe(false);
    expect(canTransition("resolved", "closed", "maintenance_staff")).toBe(false);
  });

  it("requires a note when a resolved issue is reopened", () => {
    expect(getTransition("resolved", "in_progress")?.requiresNote).toBe(true);
    expect(canTransition("resolved", "in_progress", "maintenance_staff")).toBe(false);
  });

  it("offers a manager both close and reopen on a resolved issue", () => {
    const targets = getAvailableTransitions("resolved", "department_manager").map((r) => r.to);
    expect(targets.sort()).toEqual(["closed", "in_progress"]);
  });

  it("treats only closed as terminal", () => {
    expect(ISSUE_STATUSES.filter(isTerminalStatus)).toEqual(["closed"]);
  });
});
