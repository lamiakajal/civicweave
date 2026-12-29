import Link from "next/link";
import { brand, demoNotice } from "@/config/brand";
import { Container } from "@/components/ui/container";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-surface">
      <Container className="grid gap-8 py-10 md:grid-cols-[1.2fr_1fr]">
        <div className="space-y-3">
          <Logo />
          <p className="text-sm text-muted-foreground">{brand.tagline}</p>
          <p className="max-w-prose text-xs text-muted-foreground">{demoNotice}</p>
        </div>
        <div className="space-y-2 text-sm md:justify-self-end">
          <p className="text-muted-foreground">
            Created by{" "}
            <a
              href={brand.creator.github}
              className="font-medium text-foreground underline underline-offset-4"
              rel="noopener noreferrer"
            >
              {brand.creator.name}
            </a>
          </p>
          <ul className="flex flex-wrap gap-x-4 gap-y-1">
            <li>
              <Link href="/project" className="underline underline-offset-4">
                Project status
              </Link>
            </li>
            <li>
              <a
                href={brand.repositoryUrl}
                className="underline underline-offset-4"
                rel="noopener noreferrer"
              >
                Source code
              </a>
            </li>
          </ul>
        </div>
      </Container>
    </footer>
  );
}
