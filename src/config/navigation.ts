import { hasPermission, type Role } from "@/domain/roles";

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
export function getAppNav(role: Role): NavItem[] {
  const reportsLabel: Record<Role, string> = {
    citizen: "My reports",
    maintenance_staff: "Assigned issues",
    department_manager: "Department reports",
    admin: "All reports",
  };
  return [
    { href: "/dashboard", label: "Dashboard" },
    ...(hasPermission(role, "issues:create") ? [{ href: "/report/new", label: "Report an issue" }] : []),
    { href: "/reports", label: reportsLabel[role] },
    { href: "/settings", label: "Profile settings" },
  ];
}
