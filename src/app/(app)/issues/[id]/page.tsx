import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { PriorityBadge, StatusBadge } from "@/components/issues/status-badge";
import { IssueTimeline } from "@/components/reports/issue-timeline";
import { FormAlert } from "@/components/auth/form-alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CATEGORY_LABELS } from "@/domain/issue";
import { formatDateTime } from "@/lib/format";
import { requireUser } from "@/server/auth/session";
import { getIssueDetail } from "@/server/services/issues";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Issue details" };

export default async function IssuePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  const user = await requireUser();
  const [{ id }, { created }] = await Promise.all([params, searchParams]);
  const issue = await getIssueDetail(user, id);
  if (!issue) notFound();

  const { latitude, longitude } = issue.coordinates;

  return (
    <div className="space-y-6">
      <p>
        <Link href="/reports" className="text-sm text-accent-text underline underline-offset-4">
          ← Back to reports
        </Link>
      </p>

      {created === "1" && issue.isOwner && (
        <FormAlert tone="success">
          Thank you. Your report was submitted as {issue.referenceCode}. You can follow its progress on this page.
        </FormAlert>
      )}

      <header className="space-y-2">
        <p className="text-sm text-muted-foreground">
          {issue.referenceCode} · {CATEGORY_LABELS[issue.category]}
        </p>
        <h1 className="text-3xl font-bold break-words">{issue.title}</h1>
        <div className="flex flex-wrap gap-2">
          <StatusBadge status={issue.status} />
          {issue.status !== "submitted" && <PriorityBadge priority={issue.priority} />}
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="break-words whitespace-pre-wrap">{issue.description}</p>
              {issue.attachments.length > 0 && (
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {issue.attachments.map((attachment, index) => (
                    <li key={attachment.id}>
                      <a href={attachment.url} target="_blank" rel="noopener noreferrer">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={attachment.url}
                          alt={`Photo ${index + 1} of the reported problem`}
                          loading="lazy"
                          className="aspect-square w-full rounded-lg border border-border object-cover"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <IssueTimeline entries={issue.timeline} />
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-muted-foreground">Responsible department</dt>
                  <dd className="font-medium">{issue.departmentName ?? "Not assigned"}</dd>
                </div>
                {issue.assigneeName && (
                  <div>
                    <dt className="text-muted-foreground">Assigned to</dt>
                    <dd className="font-medium">{issue.assigneeName}</dd>
                  </div>
                )}
                {issue.reporterName && (
                  <div>
                    <dt className="text-muted-foreground">Reported by</dt>
                    <dd className="font-medium">{issue.reporterName}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-muted-foreground">Reported</dt>
                  <dd className="font-medium">{formatDateTime(issue.createdAt)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Last update</dt>
                  <dd className="font-medium">{formatDateTime(issue.updatedAt)}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Location</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p className="break-words">{issue.address}</p>
              <p className="text-muted-foreground">
                {latitude}, {longitude}
              </p>
              <a
                href={`https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=18/${latitude}/${longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-accent-text underline underline-offset-4"
              >
                View on a map <ExternalLink className="size-3" aria-hidden="true" />
              </a>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
