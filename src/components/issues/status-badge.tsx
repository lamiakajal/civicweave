import { Badge, type BadgeProps } from "@/components/ui/badge";
import { PRIORITY_LABELS, STATUS_LABELS, type IssuePriority, type IssueStatus } from "@/domain";

const statusTone: Record<IssueStatus, NonNullable<BadgeProps["tone"]>> = {
  submitted: "neutral",
  under_review: "info",
  assigned: "primary",
  in_progress: "warning",
  resolved: "success",
  closed: "neutral",
};

const priorityTone: Record<IssuePriority, NonNullable<BadgeProps["tone"]>> = {
  low: "neutral",
  normal: "info",
  high: "warning",
  urgent: "danger",
};

export function StatusBadge({ status }: { status: IssueStatus }) {
  return <Badge tone={statusTone[status]}>{STATUS_LABELS[status]}</Badge>;
}

export function PriorityBadge({ priority }: { priority: IssuePriority }) {
  return <Badge tone={priorityTone[priority]}>{PRIORITY_LABELS[priority]} priority</Badge>;
}
