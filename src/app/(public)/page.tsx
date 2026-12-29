import Link from "next/link";
import {
  Archive,
  ArrowRight,
  BarChart3,
  Bell,
  Building2,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Hammer,
  HardHat,
  History,
  Inbox,
  Map as MapIcon,
  ShieldCheck,
  UserCheck,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { brand } from "@/config/brand";
import {
  ISSUE_STATUSES,
  ROLES,
  ROLE_DESCRIPTIONS,
  ROLE_LABELS,
  STATUS_DESCRIPTIONS,
  STATUS_LABELS,
  type IssueStatus,
  type Role,
} from "@/domain";

const statusIcons: Record<IssueStatus, LucideIcon> = {
  submitted: Inbox,
  under_review: ClipboardCheck,
  assigned: UserCheck,
  in_progress: Hammer,
  resolved: CheckCircle2,
  closed: Archive,
};

const roleIcons: Record<Role, LucideIcon> = {
  admin: ShieldCheck,
  department_manager: Building2,
  maintenance_staff: HardHat,
  citizen: Users,
};

const steps = [
  {
    title: "Report",
    text: "A citizen describes the problem, picks a category, adds a photo and shares the location by address or GPS.",
  },
  {
    title: "Verify and assign",
    text: "The responsible department reviews the report, sets a priority and assigns it to a maintenance team member.",
  },
  {
    title: "Resolve and confirm",
    text: "Staff update progress with notes and photos. The citizen follows each step and can give feedback at the end.",
  },
];

const capabilities: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Camera, title: "Photo and GPS reports", text: "Structured reports with images and validated coordinates." },
  { icon: MapIcon, title: "Interactive issue map", text: "Category markers, filters and nearby-issue discovery." },
  { icon: History, title: "Full audit trail", text: "Every status change records who made it and when." },
  { icon: ShieldCheck, title: "Server-side permissions", text: "Role, ownership and department scope checked on every action." },
  { icon: BarChart3, title: "Analytics", text: "Trends, workloads and resolution times in interactive charts." },
  { icon: Bell, title: "Notifications", text: "In-app updates for assignments, progress and resolution." },
];

export default function HomePage() {
  return (
    <>
      <section className="border-b border-border">
        <Container className="grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6">
            <Badge tone="warning">Early development build · sample data only</Badge>
            <h1 className="text-4xl font-bold sm:text-5xl lg:text-6xl">{brand.tagline}</h1>
            <p className="max-w-xl text-lg text-muted-foreground">{brand.description}</p>
            <div className="flex flex-wrap gap-3">
              <Link href="#how-it-works" className={buttonVariants({ size: "lg" })}>
                See how it works
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link href="/project" className={buttonVariants({ size: "lg", variant: "outline" })}>
                Project status
              </Link>
            </div>
          </div>

          <Card className="min-w-0">
            <CardHeader>
              <CardTitle>The life of a report</CardTitle>
              <CardDescription>Every report moves through the same six stages.</CardDescription>
            </CardHeader>
            <CardContent>
              <ol className="space-y-3">
                {ISSUE_STATUSES.map((status, index) => {
                  const Icon = statusIcons[status];
                  return (
                    <li key={status} className="flex items-start gap-3">
                      <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-accent-text">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">
                          {index + 1}. {STATUS_LABELS[status]}
                        </p>
                        <p className="text-sm text-muted-foreground">{STATUS_DESCRIPTIONS[status]}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </CardContent>
          </Card>
        </Container>
      </section>

      <section id="how-it-works" className="py-16">
        <Container className="space-y-8">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-3xl font-bold">How it works</h2>
            <p className="text-muted-foreground">
              One shared workflow replaces scattered calls, messages and spreadsheets.
            </p>
          </div>
          <ol className="grid gap-4 md:grid-cols-3">
            {steps.map((step, index) => (
              <li key={step.title}>
                <Card className="h-full">
                  <CardContent className="space-y-2">
                    <span className="font-heading text-sm font-bold text-accent-text">Step {index + 1}</span>
                    <h3 className="text-xl font-semibold">{step.title}</h3>
                    <p className="text-sm text-muted-foreground">{step.text}</p>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="border-y border-border bg-surface py-16">
        <Container className="space-y-8">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-3xl font-bold">Built for four roles</h2>
            <p className="text-muted-foreground">
              Each person sees only what their role needs, and the server enforces it.
            </p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ROLES.map((role) => {
              const Icon = roleIcons[role];
              return (
                <li key={role}>
                  <Card className="h-full bg-background shadow-none">
                    <CardContent className="space-y-3">
                      <span className="inline-flex size-10 items-center justify-center rounded-lg bg-navy text-primary">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <h3 className="text-lg font-semibold">{ROLE_LABELS[role]}</h3>
                      <p className="text-sm text-muted-foreground">{ROLE_DESCRIPTIONS[role]}</p>
                    </CardContent>
                  </Card>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      <section className="py-16">
        <Container className="space-y-8">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-3xl font-bold">What it is being built to do</h2>
            <p className="text-muted-foreground">
              Features arrive phase by phase. The{" "}
              <Link href="/project" className="font-medium text-accent-text underline underline-offset-4">
                project page
              </Link>{" "}
              shows exactly what is finished today.
            </p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {capabilities.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-3 rounded-xl border border-border bg-surface p-4">
                <Icon className="mt-0.5 size-5 shrink-0 text-accent-text" aria-hidden="true" />
                <div className="min-w-0">
                  <h3 className="text-base font-semibold">{title}</h3>
                  <p className="text-sm text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
