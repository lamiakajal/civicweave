import type { IssueCategory, IssuePriority, IssueStatus } from "@/domain/issue";
import type { PageMeta } from "@/lib/pagination";

/** Shapes returned by the issue services. Plain data only, so client and server can share them. */
export interface IssueListItem {
  id: string;
  referenceNumber: number;
  referenceCode: string;
  title: string;
  status: IssueStatus;
  priority: IssuePriority;
  category: IssueCategory;
  address: string;
  area: string;
  createdAt: string;
}

export interface IssueListResult {
  items: IssueListItem[];
  meta: PageMeta;
}

export interface TimelineEntry {
  id: string;
  fromStatus: IssueStatus | null;
  toStatus: IssueStatus;
  actorLabel: string;
  note?: string;
  internal: boolean;
  at: string;
}

export interface IssueDetail extends IssueListItem {
  description: string;
  coordinates: { latitude: number; longitude: number };
  updatedAt: string;
  verifiedAt?: string;
  resolvedAt?: string;
  closedAt?: string;
  departmentName: string | null;
  /** Hidden from citizens. */
  assigneeName?: string;
  reporterName?: string;
  attachments: { id: string; url: string; contentType: string }[];
  timeline: TimelineEntry[];
  isOwner: boolean;
}
