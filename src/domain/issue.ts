import type { Role } from "./roles";

export const ISSUE_CATEGORIES = [
  "road_damage",
  "streetlight",
  "drainage",
  "footpath",
  "waste_management",
  "public_infrastructure",
] as const;
export type IssueCategory = (typeof ISSUE_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<IssueCategory, string> = {
  road_damage: "Road Damage",
  streetlight: "Streetlight",
  drainage: "Drainage",
  footpath: "Footpath",
  waste_management: "Waste Management",
  public_infrastructure: "Public Infrastructure",
};

export const ISSUE_PRIORITIES = ["low", "normal", "high", "urgent"] as const;
export type IssuePriority = (typeof ISSUE_PRIORITIES)[number];

export const PRIORITY_LABELS: Record<IssuePriority, string> = {
  low: "Low",
  normal: "Normal",
  high: "High",
  urgent: "Urgent",
};

export const PRIORITY_CRITERIA: Record<IssuePriority, string> = {
  low: "Cosmetic or minor inconvenience with no safety impact.",
  normal: "Routine fault that affects daily use but is not dangerous.",
  high: "Significant disruption or a developing safety risk.",
  urgent: "Immediate danger to people or critical services.",
};

/** Workflow order from the assignment brief. */
export const ISSUE_STATUSES = [
  "submitted",
  "under_review",
  "assigned",
  "in_progress",
  "resolved",
  "closed",
] as const;
export type IssueStatus = (typeof ISSUE_STATUSES)[number];

export const STATUS_LABELS: Record<IssueStatus, string> = {
  submitted: "Submitted",
  under_review: "Under Review",
  assigned: "Assigned",
  in_progress: "In Progress",
  resolved: "Resolved",
  closed: "Closed",
};

export const STATUS_DESCRIPTIONS: Record<IssueStatus, string> = {
  submitted: "The report has been received and is waiting for review.",
  under_review: "A manager is verifying the report, its location and its priority.",
  assigned: "The report has been routed to a department and a maintenance staff member.",
  in_progress: "Maintenance work has started on site.",
  resolved: "Work is finished and waiting for final review.",
  closed: "The report has been reviewed and closed.",
};

export interface TransitionRule {
  from: IssueStatus;
  to: IssueStatus;
  /** Roles allowed to perform the transition. Scope checks happen on the server. */
  roles: readonly Role[];
  /** Whether the actor must leave a note explaining the change. */
  requiresNote: boolean;
  label: string;
}

const REVIEWERS = ["department_manager", "admin"] as const satisfies readonly Role[];
const WORKERS = ["maintenance_staff", "department_manager", "admin"] as const satisfies readonly Role[];

export const TRANSITIONS: readonly TransitionRule[] = [
  { from: "submitted", to: "under_review", roles: REVIEWERS, requiresNote: false, label: "Start review" },
  { from: "under_review", to: "assigned", roles: REVIEWERS, requiresNote: false, label: "Assign to staff" },
  { from: "assigned", to: "in_progress", roles: WORKERS, requiresNote: false, label: "Start work" },
  { from: "in_progress", to: "resolved", roles: WORKERS, requiresNote: false, label: "Mark resolved" },
  { from: "resolved", to: "closed", roles: REVIEWERS, requiresNote: false, label: "Close issue" },
  // Rework keeps the audit trail honest: the reason is mandatory.
  { from: "resolved", to: "in_progress", roles: REVIEWERS, requiresNote: true, label: "Reopen for rework" },
];

export function getTransition(from: IssueStatus, to: IssueStatus): TransitionRule | undefined {
  return TRANSITIONS.find((rule) => rule.from === from && rule.to === to);
}

export function canTransition(from: IssueStatus, to: IssueStatus, role: Role): boolean {
  const rule = getTransition(from, to);
  return rule !== undefined && rule.roles.includes(role);
}

export function getAvailableTransitions(status: IssueStatus, role: Role): TransitionRule[] {
  return TRANSITIONS.filter((rule) => rule.from === status && rule.roles.includes(role));
}

export function isTerminalStatus(status: IssueStatus): boolean {
  return !TRANSITIONS.some((rule) => rule.from === status);
}

const REFERENCE_PREFIX = "CW";

/** Human-friendly public reference, for example CW-000042. */
export function formatReferenceCode(sequence: number): string {
  return `${REFERENCE_PREFIX}-${String(sequence).padStart(6, "0")}`;
}

/** Internal notes are for the people doing the work; citizens never see them. */
export function canViewInternalNotes(role: Role): boolean {
  return role !== "citizen";
}
