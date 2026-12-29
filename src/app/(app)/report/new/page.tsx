import type { Metadata } from "next";
import { ReportForm } from "@/components/reports/report-form";
import { requireAccess } from "@/server/auth/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Report an issue" };

export default async function NewReportPage() {
  await requireAccess({ permission: "issues:create" });
  return (
    <div className="max-w-2xl space-y-6">
      <header className="space-y-1">
        <h1 className="text-3xl font-bold">Report an issue</h1>
        <p className="text-muted-foreground">
          Tell the city what needs fixing. Reports go to the responsible department, and you can
          follow every step.
        </p>
      </header>
      <ReportForm />
    </div>
  );
}
