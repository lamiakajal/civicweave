import { describe, expect, it } from "vitest";
import { ISSUE_STATUSES, isPlausibleCoordinates, haversineDistanceMeters } from "@/domain";
import { canTransition } from "@/domain/issue";
import { DEMO_EMAILS } from "@/config/demo";
import { generateSeedData, summarizeSeedData } from "@/server/seed/generate";

const data = generateSeedData();

describe("sample data volume (assignment minimums)", () => {
  const summary = summarizeSeedData(data);

  it("meets the minimum counts", () => {
    expect(summary.departments).toBeGreaterThanOrEqual(5);
    expect(summary.issues).toBeGreaterThanOrEqual(100);
    expect(summary.staff).toBeGreaterThanOrEqual(20);
    expect(summary.locations).toBeGreaterThanOrEqual(30);
  });

  it("includes all four roles", () => {
    expect(summary.admins).toBeGreaterThanOrEqual(1);
    expect(summary.managers).toBeGreaterThanOrEqual(1);
    expect(summary.staff).toBeGreaterThanOrEqual(1);
    expect(summary.citizens).toBeGreaterThanOrEqual(1);
  });

  it("covers every workflow status", () => {
    for (const status of ISSUE_STATUSES) {
      expect(data.issues.some((issue) => issue.status === status)).toBe(true);
    }
  });

  it("contains demo accounts for each role", () => {
    const emails = data.users.filter((u) => u.isDemo).map((u) => u.email).sort();
    expect(emails).toEqual(Object.values(DEMO_EMAILS).sort());
  });
});

describe("sample data integrity", () => {
  const userKeys = new Set(data.users.map((u) => u.key));
  const departmentKeys = new Set(data.departments.map((d) => d.key));
  const locationKeys = new Set(data.locations.map((l) => l.key));
  const usersByKey = new Map(data.users.map((u) => [u.key, u]));

  it("uses unique emails, keys and reference numbers", () => {
    expect(new Set(data.users.map((u) => u.email)).size).toBe(data.users.length);
    expect(new Set(data.users.map((u) => u.key)).size).toBe(data.users.length);
    expect(new Set(data.issues.map((i) => i.referenceNumber)).size).toBe(data.issues.length);
  });

  it("only references people, departments and locations that exist", () => {
    for (const issue of data.issues) {
      expect(userKeys.has(issue.reporterKey)).toBe(true);
      expect(departmentKeys.has(issue.departmentKey)).toBe(true);
      expect(locationKeys.has(issue.locationKey)).toBe(true);
      if (issue.assigneeKey) expect(userKeys.has(issue.assigneeKey)).toBe(true);
    }
    for (const department of data.departments) {
      expect(usersByKey.get(department.managerKey)?.role).toBe("department_manager");
    }
  });

  it("assigns issues to staff of the same department", () => {
    for (const issue of data.issues) {
      if (!issue.assigneeKey) continue;
      const assignee = usersByKey.get(issue.assigneeKey)!;
      expect(assignee.role).toBe("maintenance_staff");
      expect(assignee.departmentKey).toBe(issue.departmentKey);
    }
  });

  it("only assigns issues that reached the assigned stage", () => {
    for (const issue of data.issues) {
      const reachedAssigned = ISSUE_STATUSES.indexOf(issue.status) >= ISSUE_STATUSES.indexOf("assigned");
      expect(Boolean(issue.assigneeKey)).toBe(reachedAssigned);
      expect(Boolean(issue.task)).toBe(reachedAssigned);
    }
  });

  it("records a valid, role-permitted status history ending at the current status", () => {
    for (const issue of data.issues) {
      expect(issue.history[0]?.toStatus).toBe("submitted");
      expect(issue.history[issue.history.length - 1]?.toStatus).toBe(issue.status);
      for (let i = 1; i < issue.history.length; i += 1) {
        const entry = issue.history[i]!;
        const before = issue.history[i - 1]!;
        expect(entry.fromStatus).toBe(before.toStatus);
        expect(canTransition(entry.fromStatus!, entry.toStatus, entry.actorRole)).toBe(true);
        expect(entry.at.getTime()).toBeGreaterThanOrEqual(before.at.getTime());
      }
    }
  });

  it("never creates timestamps in the future", () => {
    const now = new Date("2026-12-01T00:00:00.000Z").getTime();
    for (const issue of data.issues) {
      expect(issue.updatedAt.getTime()).toBeLessThanOrEqual(now);
      if (issue.feedback) expect(issue.feedback.at.getTime()).toBeLessThanOrEqual(now);
    }
  });

  it("generates plausible coordinates", () => {
    for (const issue of data.issues) expect(isPlausibleCoordinates(issue.coordinates)).toBe(true);
    for (const location of data.locations) expect(isPlausibleCoordinates(location.coordinates)).toBe(true);
  });

  it("only attaches feedback to closed issues, with ratings from 1 to 5", () => {
    for (const issue of data.issues) {
      if (!issue.feedback) continue;
      expect(issue.status).toBe("closed");
      expect(issue.feedback.rating).toBeGreaterThanOrEqual(1);
      expect(issue.feedback.rating).toBeLessThanOrEqual(5);
    }
  });

  it("plants near-duplicate pairs close together in the same category", () => {
    expect(data.duplicatePairs.length).toBeGreaterThanOrEqual(1);
    const issuesByKey = new Map(data.issues.map((i) => [i.key, i]));
    for (const pair of data.duplicatePairs) {
      const original = issuesByKey.get(pair.originalKey)!;
      const duplicate = issuesByKey.get(pair.duplicateKey)!;
      expect(duplicate.category).toBe(original.category);
      expect(haversineDistanceMeters(original.coordinates, duplicate.coordinates)).toBeLessThan(40);
      expect(duplicate.createdAt.getTime()).toBeGreaterThan(original.createdAt.getTime());
    }
  });
});

describe("determinism", () => {
  it("returns identical data for the same seed", () => {
    const again = generateSeedData();
    expect(JSON.stringify(again)).toBe(JSON.stringify(data));
  });

  it("returns different data for a different seed", () => {
    const other = generateSeedData({ seed: 7 });
    expect(JSON.stringify(other)).not.toBe(JSON.stringify(data));
  });
});
