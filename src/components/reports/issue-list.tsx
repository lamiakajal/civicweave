import Link from "next/link";
import { MapPin } from "lucide-react";
import { PriorityBadge, StatusBadge } from "@/components/issues/status-badge";
import { CATEGORY_LABELS } from "@/domain/issue";
import { formatDate } from "@/lib/format";
import type { IssueListItem } from "@/lib/issue-types";

export function IssueList({ items }: { items: IssueListItem[] }) {
  return (
    <ul className="space-y-3">
      {items.map((issue) => (
        <li key={issue.id}>
          <Link
            href={`/issues/${issue.id}`}
            className="block rounded-xl border border-border bg-surface p-4 transition-colors hover:border-primary"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0 space-y-1">
                <p className="text-xs text-muted-foreground">
                  {issue.referenceCode} · {CATEGORY_LABELS[issue.category]} · {formatDate(issue.createdAt)}
                </p>
                <p className="font-medium break-words">{issue.title}</p>
                <p className="flex items-center gap-1 text-sm text-muted-foreground">
                  <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                  <span className="break-words">{issue.address}</span>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <StatusBadge status={issue.status} />
                {issue.status !== "submitted" && <PriorityBadge priority={issue.priority} />}
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
