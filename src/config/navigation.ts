export interface NavItem {
  href: string;
  label: string;
}

export const publicNav: readonly NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/project", label: "Project" },
];

export const authNav = {
  signIn: { href: "/login", label: "Sign in" },
  register: { href: "/register", label: "Get started" },
} as const;

/** Links shown inside the signed-in application. Only pages that exist are listed. */
export const appNav: readonly NavItem[] = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/settings", label: "Profile settings" },
];
