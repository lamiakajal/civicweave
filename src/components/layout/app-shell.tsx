import type { ReactNode } from "react";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { getAppNav } from "@/config/navigation";
import { ROLE_LABELS, type Role } from "@/domain";
import { Logo } from "./logo";
import { AppNav } from "./app-nav";
import { ThemeToggle } from "./theme-toggle";

interface AppShellProps {
  user: { name: string; role: Role };
  children: ReactNode;
}

export function AppShell({ user, children }: AppShellProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
        <Container className="flex h-16 items-center justify-between gap-3">
          <Logo />
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden text-right sm:block">
              <p className="max-w-40 truncate text-sm font-medium">{user.name}</p>
              <p className="text-xs text-muted-foreground">{ROLE_LABELS[user.role]}</p>
            </div>
            <Badge tone="primary" className="sm:hidden">
              {ROLE_LABELS[user.role]}
            </Badge>
            <ThemeToggle />
            <SignOutButton />
          </div>
        </Container>
      </header>
      <Container className="grid flex-1 gap-6 py-6 md:grid-cols-[13rem_minmax(0,1fr)]">
        <AppNav items={getAppNav(user.role)} />
        <main id="main" className="min-w-0">
          {children}
        </main>
      </Container>
    </div>
  );
}
