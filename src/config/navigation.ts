export interface NavItem {
  href: string;
  label: string;
}

export const publicNav: readonly NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/project", label: "Project" },
];
