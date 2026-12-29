import Link from "next/link";
import { authNav, publicNav } from "@/config/navigation";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <Container className="relative flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {publicNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <Link href={authNav.signIn.href} className={`${buttonVariants({ variant: "ghost", size: "sm" })} hidden md:inline-flex`}>
            {authNav.signIn.label}
          </Link>
          <Link href={authNav.register.href} className={`${buttonVariants({ size: "sm" })} hidden md:inline-flex`}>
            {authNav.register.label}
          </Link>
          <ThemeToggle />
          <MobileNav items={[...publicNav, authNav.signIn, authNav.register]} />
        </div>
      </Container>
    </header>
  );
}
