import "server-only";
import { Types } from "mongoose";
import { ISSUE_STATUSES, type IssueCategory, type IssuePriority, type IssueStatus } from "@/domain";
import { getIssueScope, type IssueScope } from "@/server/auth/scope";
import type { CurrentUser } from "@/server/auth/types";
import { connectToDatabase } from "@/server/db/connection";
import { DepartmentModel } from "@/server/db/models/department";
import { IssueModel } from "@/server/db/models/issue";
import { UserProfileModel } from "@/server/db/models/user-profile";

export interface DashboardIssue {
  id: string;
  referenceNumber: number;
  title: string;
  status: IssueStatus;
  priority: IssuePriority;
  category: IssueCategory;
  createdAt: string;
}

export interface DashboardData {
  total: number;
  open: number;
  byStatus: Record<IssueStatus, number>;
  recent: DashboardIssue[];
  extras: { label: string; value: string }[];
}

/** Translates a role-level scope into a database filter. null means no access. */
function toFilter(scope: IssueScope): Record<string, unknown> | null {
  switch (scope.kind) {
    case "all":
      return {};
    case "reporter":
      return { reporterId: new Types.ObjectId(scope.profileId) };
    case "department":
      return { departmentId: new Types.ObjectId(scope.departmentId) };
    case "assignee":
      return { assigneeId: new Types.ObjectId(scope.profileId) };
    default:
      return null;
  }
}

export async function getDashboardData(user: CurrentUser): Promise<DashboardData> {
  const emptyCounts = Object.fromEntries(ISSUE_STATUSES.map((s) => [s, 0])) as Record<IssueStatus, number>;
  const filter = toFilter(getIssueScope(user));
  if (!filter) return { total: 0, open: 0, byStatus: emptyCounts, recent: [], extras: [] };

  await connectToDatabase();

  const [statusRows, recent] = await Promise.all([
    IssueModel.aggregate<{ _id: IssueStatus; count: number }>([
      { $match: filter },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    IssueModel.find(filter)
      .sort({ createdAt: -1 })
      .limit(5)
      .select("referenceNumber title status priority category createdAt")
      .lean(),
  ]);

  const byStatus = { ...emptyCounts };
  for (const row of statusRows) byStatus[row._id] = row.count;
  const total = Object.values(byStatus).reduce((sum, n) => sum + n, 0);

  const extras: DashboardData["extras"] = [];
  if (user.role === "department_manager" && user.departmentId) {
    const [department, staffCount] = await Promise.all([
      DepartmentModel.findById(user.departmentId).select("name").lean(),
      UserProfileModel.countDocuments({
        departmentId: new Types.ObjectId(user.departmentId),
        role: "maintenance_staff",
        active: true,
      }),
    ]);
    extras.push({ label: "Department", value: department?.name ?? "Unknown" });
    extras.push({ label: "Active maintenance staff", value: String(staffCount) });
  }
  if (user.role === "admin") {
    const [people, departments] = await Promise.all([
      UserProfileModel.countDocuments({ active: true }),
      DepartmentModel.countDocuments({ active: true }),
    ]);
    extras.push({ label: "Active people", value: String(people) });
    extras.push({ label: "Active departments", value: String(departments) });
  }

  return {
    total,
    open: total - byStatus.closed,
    byStatus,
    recent: recent.map((issue) => ({
      id: issue._id.toString(),
      referenceNumber: issue.referenceNumber,
      title: issue.title,
      status: issue.status as IssueStatus,
      priority: issue.priority as IssuePriority,
      category: issue.category as IssueCategory,
      createdAt: issue.createdAt.toISOString(),
    })),
    extras,
  };
}
