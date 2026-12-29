import type { Metadata } from "next";
import { CheckCircle2, Circle, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { brand, demoNotice } from "@/config/brand";
import { roadmap, techStack, type PhaseStatus } from "@/config/project";

export const metadata: Metadata = {
  title: "Project",
  description: `About ${brand.name}, a civic issue reporting platform created by ${brand.creator.name}: what it does, how it is built and what is finished so far.`,
  alternates: { canonical: "/project" },
};

const statusDisplay: Record<PhaseStatus, { label: string; tone: "success" | "info" | "neutral"; icon: typeof Circle }> = {
  done: { label: "Done", tone: "success", icon: CheckCircle2 },
  next: { label: "Up next", tone: "info", icon: Clock },
  planned: { label: "Planned", tone: "neutral", icon: Circle },
};

export default function ProjectPage() {
  return (
    <Container className="max-w-4xl space-y-12 py-14">
      <header className="space-y-4">
        <h1 className="text-4xl font-bold">About {brand.name}</h1>
        <p className="text-lg text-muted-foreground">{brand.description}</p>
        <p className="text-muted-foreground">
          {brand.name} is a portfolio project created by{" "}
          <a
            href={brand.creator.github}
            className="font-medium text-foreground underline underline-offset-4"
            rel="noopener noreferrer"
          >
            {brand.creator.name}
          </a>
          , a full stack developer. It is a full-stack Next.js application in a single repository, built
          in public, one phase at a time.
        </p>
        <p className="rounded-lg border border-border bg-muted p-3 text-sm text-muted-foreground">
          {demoNotice}
        </p>
      </header>

      <section aria-labelledby="status-heading" className="space-y-4">
        <h2 id="status-heading" className="text-2xl font-bold">
          Build status
        </h2>
        <ol className="space-y-3">
          {roadmap.map((phase) => {
            const display = statusDisplay[phase.status];
            const Icon = display.icon;
            return (
              <li key={phase.id}>
                <Card className="shadow-none">
                  <CardContent className="flex flex-wrap items-start justify-between gap-3 py-4 sm:py-4">
                    <div className="min-w-0 space-y-0.5">
                      <h3 className="text-base font-semibold">
                        Phase {phase.id}: {phase.title}
                      </h3>
                      <p className="text-sm text-muted-foreground">{phase.summary}</p>
                    </div>
                    <Badge tone={display.tone}>
                      <Icon className="size-3.5" aria-hidden="true" />
                      {display.label}
                    </Badge>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="stack-heading" className="space-y-4">
        <h2 id="stack-heading" className="text-2xl font-bold">
          Technology
        </h2>
        <dl className="grid gap-4 sm:grid-cols-2">
          {techStack.map((group) => (
            <div key={group.group} className="rounded-xl border border-border bg-surface p-4">
              <dt className="text-sm font-semibold">{group.group}</dt>
              <dd className="mt-1 text-sm text-muted-foreground">{group.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="source-heading" className="space-y-2">
        <h2 id="source-heading" className="text-2xl font-bold">
          Source code
        </h2>
        <p className="text-muted-foreground">
          The code, documentation and roadmap are public on{" "}
          <a
            href={brand.repositoryUrl}
            className="font-medium text-accent-text underline underline-offset-4"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
          .
        </p>
      </section>
    </Container>
  );
}
