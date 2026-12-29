import type { Metadata } from "next";
import Link from "next/link";
import { PriorityBadge, StatusBadge } from "@/components/issues/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/format";
import { hasPermission } from "@/domain/roles";
import { CATEGORY_LABELS, ISSUE_STATUSES, ROLE_LABELS, STATUS_LABELS, formatReferenceCode, type Role } from "@/domain";
import { requireUser } from "@/server/auth/session";
import { getDashboardData } from "@/server/services/dashboard";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

const SCOPE_TEXT: Record<Role, { heading: string; description: string; empty: string }> = {
  citizen: {
    heading: "Your reports",
    description: "Reports you have submitted.",
    empty: "You have not submitted any reports yet. Use “Report an issue” to send your first one.",
  },
  maintenance_staff: {
    heading: "Your assigned work",
    description: "Issues assigned to you.",
    empty: "Nothing is assigned to you right now.",
  },
  department_manager: {
    heading: "Your department",
    description: "Every report routed to your department.",
    empty: "No reports have been routed to your department yet.",
  },
  admin: {
    heading: "All reports",
    description: "Every report in the system.",
    empty: "There are no reports yet. Run the seed script to load sample data.",
  },
};

export default async function DashboardPage() {
  const user = await requireUser();
  const data = await getDashboardData(user);
  const text = SCOPE_TEXT[user.role];
  const firstName = user.name.split(" ")[0];

  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h1 className="text-3xl font-bold">Welcome, {firstName}</h1>
        <p className="text-muted-foreground">{ROLE_LABELS[user.role]} dashboard</p>
        {hasPermission(user.role, "issues:create") && (
          <p className="pt-2">
            <Link href="/report/new" className={buttonVariants()}>
              Report an issue
            </Link>
          </p>
        )}
      </header>

      <section aria-labelledby="overview-heading" className="space-y-4">
        <h2 id="overview-heading" className="text-xl font-semibold">
          {text.heading}
        </h2>
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardContent>
              <dt className="text-sm text-muted-foreground">Total</dt>
              <dd className="font-heading text-3xl font-bold">{data.total}</dd>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <dt className="text-sm text-muted-foreground">Open (not yet closed)</dt>
              <dd className="font-heading text-3xl font-bold">{data.open}</dd>
            </CardContent>
          </Card>
          {data.extras.map((extra) => (
            <Card key={extra.label}>
              <CardContent>
                <dt className="text-sm text-muted-foreground">{extra.label}</dt>
                <dd className="font-heading text-xl font-bold">{extra.value}</dd>
              </CardContent>
            </Card>
          ))}
        </dl>

        {data.total === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">{text.empty}</p>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>By status</CardTitle>
              <CardDescription>{text.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {ISSUE_STATUSES.map((status) => (
                  <li key={status} className="flex items-center justify-between rounded-lg bg-muted px-3 py-2">
                    <StatusBadge status={status} />
                    <span className="font-semibold" aria-label={`${data.byStatus[status]} ${STATUS_LABELS[status]}`}>
                      {data.byStatus[status]}
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </section>

      {data.recent.length > 0 && (
        <section aria-labelledby="recent-heading" className="space-y-3">
          <h2 id="recent-heading" className="text-xl font-semibold">
            Most recent
          </h2>
          <ul className="space-y-2">
            {data.recent.map((issue) => (
              <li key={issue.id}>
                <Link href={`/issues/${issue.id}`} className="block rounded-xl border border-border bg-surface p-4 transition-colors hover:border-primary">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">
                      {formatReferenceCode(issue.referenceNumber)} · {CATEGORY_LABELS[issue.category]} ·{" "}
                      {formatDate(issue.createdAt)}
                    </p>
                    <p className="font-medium">{issue.title}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <StatusBadge status={issue.status} />
                    <PriorityBadge priority={issue.priority} />
                  </div>
                </div>
                </Link>
              </li>
            ))}
          </ul>
          <p>
            <Link href="/reports" className="text-sm text-accent-text underline underline-offset-4">
              See all reports
            </Link>
          </p>
        </section>
      )}
    </div>
  );
}
