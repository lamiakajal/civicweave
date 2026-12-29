import "server-only";
import mongoose, { Types } from "mongoose";
import { getDefaultDepartmentCode } from "@/domain/department";
import {
  canViewInternalNotes,
  formatReferenceCode,
  type IssueCategory,
  type IssuePriority,
  type IssueStatus,
} from "@/domain/issue";
export type { IssueDetail, IssueListItem, IssueListResult, TimelineEntry } from "@/lib/issue-types";
import { ROLE_LABELS, type Role } from "@/domain/roles";
import type { IssueDetail, IssueListResult } from "@/lib/issue-types";
import { buildPageMeta } from "@/lib/pagination";
import { escapeRegExp, parseReferenceQuery } from "@/lib/search";
import type { CreateIssueInput, ListIssuesQuery } from "@/lib/validation/issue";
import { getIssueScope } from "@/server/auth/scope";
import type { CurrentUser } from "@/server/auth/types";
import { connectToDatabase } from "@/server/db/connection";
import { DepartmentModel } from "@/server/db/models/department";
import { IssueModel } from "@/server/db/models/issue";
import { nextSequence } from "@/server/db/models/counter";
import { StatusHistoryModel } from "@/server/db/models/status-history";
import { UploadModel } from "@/server/db/models/upload";
import { UserProfileModel } from "@/server/db/models/user-profile";
import { ServiceError } from "./errors";
import { scopeToFilter } from "./scope-filter";

const isObjectId = (value: string): boolean => /^[a-f0-9]{24}$/i.test(value);

export async function createIssue(
  user: CurrentUser,
  input: CreateIssueInput,
): Promise<{ id: string; referenceNumber: number; referenceCode: string }> {
  await connectToDatabase();
  const reporterId = new Types.ObjectId(user.id);

  // Reports go straight to the department that owns the category; a manager can reassign them.
  const department = await DepartmentModel.findOne({
    code: getDefaultDepartmentCode(input.category),
    active: true,
  })
    .select("_id")
    .lean();
  if (!department) {
    throw new ServiceError(
      "service_unavailable",
      "No department can receive this report yet. Please try again later.",
    );
  }

  const uniqueUploadIds = [...new Set(input.attachmentIds)];
  const uploads = uniqueUploadIds.length
    ? await UploadModel.find({
        _id: { $in: uniqueUploadIds.map((id) => new Types.ObjectId(id)) },
        uploaderId: reporterId,
        attachedIssueId: null,
      }).lean()
    : [];
  if (uploads.length !== uniqueUploadIds.length) {
    throw new ServiceError(
      "validation_failed",
      "A photo is no longer available. Remove it and upload it again.",
      {
        attachmentIds: ["A photo is no longer available."],
      },
    );
  }

  // Gaps in the numbering are acceptable; duplicates are not, so the counter is atomic.
  const referenceNumber = await nextSequence("issue");

  const session = await mongoose.startSession();
  let issueId: Types.ObjectId | undefined;
  try {
    await session.withTransaction(async () => {
      const [issue] = await IssueModel.create(
        [
          {
            referenceNumber,
            title: input.title,
            description: input.description,
            category: input.category,
            priority: "normal",
            status: "submitted",
            departmentId: department._id,
            reporterId,
            address: input.address,
            location: { type: "Point", coordinates: [input.longitude, input.latitude] },
            attachments: uploads.map((upload) => ({
              url: upload.url,
              kind: "report",
              contentType: upload.contentType,
              sizeBytes: upload.sizeBytes,
              uploadedBy: reporterId,
              uploadedAt: upload.createdAt,
            })),
          },
        ],
        { session },
      );
      issueId = issue!._id;

      await StatusHistoryModel.create(
        [
          {
            issueId,
            fromStatus: null,
            toStatus: "submitted",
            actorId: reporterId,
            actorRole: user.role,
            internal: false,
          },
        ],
        { session },
      );

      if (uploads.length > 0) {
        const result = await UploadModel.updateMany(
          { _id: { $in: uploads.map((upload) => upload._id) }, attachedIssueId: null },
          { $set: { attachedIssueId: issueId } },
          { session },
        );
        // A photo claimed by a concurrent request aborts the whole transaction.
        if (result.modifiedCount !== uploads.length) {
          throw new ServiceError("conflict", "A photo was already used. Upload it again.");
        }
      }
    });
  } finally {
    await session.endSession();
  }

  return {
    id: issueId!.toString(),
    referenceNumber,
    referenceCode: formatReferenceCode(referenceNumber),
  };
}

export async function listIssues(
  user: CurrentUser,
  query: ListIssuesQuery,
): Promise<IssueListResult> {
  const scopeFilter = scopeToFilter(getIssueScope(user));
  if (!scopeFilter) return { items: [], meta: buildPageMeta(1, query.pageSize, 0) };

  const filter: Record<string, unknown> = { ...scopeFilter };
  if (query.status) filter.status = query.status;
  if (query.category) filter.category = query.category;
  if (query.q) {
    const reference = parseReferenceQuery(query.q);
    if (reference) {
      filter.referenceNumber = reference;
    } else {
      // Partial, case-insensitive match. Fine at this scale; a text or Atlas Search index replaces it later.
      const pattern = new RegExp(escapeRegExp(query.q), "i");
      filter.$or = [{ title: pattern }, { address: pattern }];
    }
  }

  await connectToDatabase();
  const total = await IssueModel.countDocuments(filter);
  const meta = buildPageMeta(
    Math.min(query.page, Math.max(1, Math.ceil(total / query.pageSize))),
    query.pageSize,
    total,
  );

  const rows = await IssueModel.find(filter)
    .sort(query.sort === "oldest" ? { createdAt: 1, _id: 1 } : { createdAt: -1, _id: -1 })
    .skip((meta.page - 1) * meta.pageSize)
    .limit(meta.pageSize)
    .select("referenceNumber title status priority category address area createdAt")
    .lean();

  return {
    items: rows.map((row) => ({
      id: row._id.toString(),
      referenceNumber: row.referenceNumber,
      referenceCode: formatReferenceCode(row.referenceNumber),
      title: row.title,
      status: row.status as IssueStatus,
      priority: row.priority as IssuePriority,
      category: row.category as IssueCategory,
      address: row.address,
      area: row.area,
      createdAt: row.createdAt.toISOString(),
    })),
    meta,
  };
}

/** Returns null when the issue does not exist or is outside the user's scope (the two look the same). */
export async function getIssueDetail(user: CurrentUser, id: string): Promise<IssueDetail | null> {
  if (!isObjectId(id)) return null;
  const scopeFilter = scopeToFilter(getIssueScope(user));
  if (!scopeFilter) return null;

  await connectToDatabase();
  const issue = await IssueModel.findOne({ ...scopeFilter, _id: new Types.ObjectId(id) }).lean();
  if (!issue) return null;

  const seesInternal = canViewInternalNotes(user.role);
  const [department, history] = await Promise.all([
    DepartmentModel.findById(issue.departmentId).select("name").lean(),
    StatusHistoryModel.find({ issueId: issue._id, ...(seesInternal ? {} : { internal: false }) })
      .sort({ createdAt: 1, _id: 1 })
      .lean(),
  ]);

  // Staff-facing views name the people involved; citizens only see roles.
  const peopleIds = seesInternal
    ? [
        ...new Set(
          [issue.reporterId, issue.assigneeId, ...history.map((h) => h.actorId)]
            .filter(Boolean)
            .map(String),
        ),
      ]
    : [];
  const people = peopleIds.length
    ? await UserProfileModel.find({ _id: { $in: peopleIds.map((p) => new Types.ObjectId(p)) } })
        .select("name")
        .lean()
    : [];
  const nameOf = new Map(people.map((person) => [person._id.toString(), person.name]));

  const actorLabel = (actorId: Types.ObjectId, role: Role): string => {
    if (seesInternal)
      return `${nameOf.get(actorId.toString()) ?? "Unknown"} (${ROLE_LABELS[role]})`;
    return actorId.toString() === user.id ? "You" : ROLE_LABELS[role];
  };

  const iso = (date?: Date | null) => (date ? date.toISOString() : undefined);
  const detail: IssueDetail = {
    id: issue._id.toString(),
    referenceNumber: issue.referenceNumber,
    referenceCode: formatReferenceCode(issue.referenceNumber),
    title: issue.title,
    description: issue.description,
    status: issue.status as IssueStatus,
    priority: issue.priority as IssuePriority,
    category: issue.category as IssueCategory,
    address: issue.address,
    area: issue.area,
    coordinates: {
      latitude: issue.location.coordinates[1]!,
      longitude: issue.location.coordinates[0]!,
    },
    createdAt: issue.createdAt.toISOString(),
    updatedAt: issue.updatedAt.toISOString(),
    departmentName: department?.name ?? null,
    attachments: issue.attachments.map((attachment) => ({
      id: String(attachment._id),
      url: attachment.url,
      contentType: attachment.contentType,
    })),
    timeline: history.map((entry) => ({
      id: entry._id.toString(),
      fromStatus: (entry.fromStatus ?? null) as IssueStatus | null,
      toStatus: entry.toStatus as IssueStatus,
      actorLabel: actorLabel(entry.actorId, entry.actorRole as Role),
      ...(entry.note ? { note: entry.note } : {}),
      internal: entry.internal,
      at: entry.createdAt.toISOString(),
    })),
    isOwner: issue.reporterId.toString() === user.id,
  };
  const verifiedAt = iso(issue.verifiedAt);
  const resolvedAt = iso(issue.resolvedAt);
  const closedAt = iso(issue.closedAt);
  if (verifiedAt) detail.verifiedAt = verifiedAt;
  if (resolvedAt) detail.resolvedAt = resolvedAt;
  if (closedAt) detail.closedAt = closedAt;
  if (seesInternal) {
    detail.reporterName = nameOf.get(issue.reporterId.toString()) ?? "Unknown";
    if (issue.assigneeId)
      detail.assigneeName = nameOf.get(issue.assigneeId.toString()) ?? "Unknown";
  }
  return detail;
}
