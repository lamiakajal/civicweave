import { Badge } from "@/components/ui/badge";
import { STATUS_LABELS } from "@/domain/issue";
import { formatDateTime } from "@/lib/format";
import type { TimelineEntry } from "@/lib/issue-types";

export function IssueTimeline({ entries }: { entries: TimelineEntry[] }) {
  return (
    <ol className="space-y-4 border-l-2 border-border pl-5">
      {entries.map((entry) => (
        <li key={entry.id} className="relative">
          <span aria-hidden="true" className="absolute top-1.5 -left-[1.6rem] size-3 rounded-full bg-primary" />
          <p className="text-sm font-medium">
            {entry.fromStatus === null ? `Submitted` : `${STATUS_LABELS[entry.fromStatus]} → ${STATUS_LABELS[entry.toStatus]}`}
            {entry.internal && (
              <Badge tone="warning" className="ml-2 align-middle">
                Internal
              </Badge>
            )}
          </p>
          <p className="text-xs text-muted-foreground">
            {entry.actorLabel} · {formatDateTime(entry.at)}
          </p>
          {entry.note && <p className="mt-1 text-sm break-words">{entry.note}</p>}
        </li>
      ))}
    </ol>
  );
}
