import type { Metadata } from "next";
import Link from "next/link";
import { IssueList } from "@/components/reports/issue-list";
import { Pagination } from "@/components/reports/pagination";
import { Button, buttonVariants } from "@/components/ui/button";
import { CATEGORY_LABELS, ISSUE_CATEGORIES, ISSUE_STATUSES, STATUS_LABELS, type Role } from "@/domain";
import { getAppNav } from "@/config/navigation";
import { hasPermission } from "@/domain/roles";
import { listIssuesSchema } from "@/lib/validation/issue";
import { requireUser } from "@/server/auth/session";
import { listIssues } from "@/server/services/issues";

export const metadata: Metadata = { title: "Reports" };
export const dynamic = "force-dynamic";

const EMPTY_TEXT: Record<Role, string> = {
  citizen: "You have not reported anything yet.",
  maintenance_staff: "No issues are assigned to you right now.",
  department_manager: "No reports have been routed to your department yet.",
  admin: "There are no reports yet. Run the seed script to load sample data.",
};

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const raw = Object.fromEntries(Object.entries(await searchParams).map(([key, value]) => [key, first(value)]));
  const parsed = listIssuesSchema.safeParse(raw);
  // Bad values in a hand-edited URL fall back to the defaults instead of an error page.
  const query = parsed.success ? parsed.data : listIssuesSchema.parse({});
  const { items, meta } = await listIssues(user, query);

  const title = getAppNav(user.role).find((item) => item.href === "/reports")?.label ?? "Reports";
  const filtered = Boolean(query.status || query.category || query.q);
  const selectClass = "h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm";

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold">{title}</h1>
          <p className="text-muted-foreground">
            {meta.total} {meta.total === 1 ? "report" : "reports"}
            {filtered ? " match your filters" : ""}
          </p>
        </div>
        {hasPermission(user.role, "issues:create") && (
          <Link href="/report/new" className={buttonVariants()}>
            Report an issue
          </Link>
        )}
      </header>

      <form method="get" role="search" aria-label="Filter reports" className="grid gap-3 rounded-xl border border-border bg-surface p-4 sm:grid-cols-2 lg:grid-cols-5">
        <label className="space-y-1 text-sm lg:col-span-2">
          <span className="font-medium">Search</span>
          <input type="search" name="q" defaultValue={query.q ?? ""} maxLength={100} placeholder="Title, address or CW-000123" className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm" />
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium">Status</span>
          <select name="status" defaultValue={query.status ?? ""} className={selectClass}>
            <option value="">All statuses</option>
            {ISSUE_STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium">Category</span>
          <select name="category" defaultValue={query.category ?? ""} className={selectClass}>
            <option value="">All categories</option>
            {ISSUE_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {CATEGORY_LABELS[category]}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium">Sort</span>
          <select name="sort" defaultValue={query.sort} className={selectClass}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </label>
        <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-5">
          <Button type="submit" size="sm">
            Apply filters
          </Button>
          {filtered && (
            <Link href="/reports" className={buttonVariants({ variant: "ghost", size: "sm" })}>
              Clear
            </Link>
          )}
        </div>
      </form>

      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">
          {filtered ? "No reports match these filters. Try clearing them." : EMPTY_TEXT[user.role]}
        </p>
      ) : (
        <>
          <IssueList items={items} />
          <Pagination
            meta={meta}
            basePath="/reports"
            params={{ q: query.q, status: query.status, category: query.category, sort: query.sort === "newest" ? undefined : query.sort }}
          />
        </>
      )}
    </div>
  );
}
