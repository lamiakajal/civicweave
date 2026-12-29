export type PhaseStatus = "done" | "next" | "planned";

export interface RoadmapPhase {
  id: number;
  title: string;
  summary: string;
  status: PhaseStatus;
}

/** Mirrors docs/roadmap.md. Update both together when a phase ships. */
export const roadmap: readonly RoadmapPhase[] = [
  { id: 1, title: "Foundation and design system", summary: "Project setup, theme, shared domain rules, CI.", status: "done" },
  { id: 2, title: "Database and sample data", summary: "MongoDB models and a seed with 100+ sample issues.", status: "done" },
  { id: 3, title: "Authentication and roles", summary: "Registration, login, protected routes, server-side authorization.", status: "done" },
  { id: 4, title: "Citizen reporting", summary: "Report form, photo upload, GPS, My Reports.", status: "next" },
  { id: 5, title: "Issue management", summary: "Verification, priority, assignment, status history.", status: "planned" },
  { id: 6, title: "Departments and teams", summary: "Department admin, staff tasks and workload.", status: "planned" },
  { id: 7, title: "Map and location", summary: "Interactive map, filters and nearby issues.", status: "planned" },
  { id: 8, title: "Analytics", summary: "Admin dashboard with interactive charts.", status: "planned" },
  { id: 9, title: "Notifications and feedback", summary: "In-app notifications, activity history, citizen feedback.", status: "planned" },
  { id: 10, title: "Quality and SEO", summary: "Accessibility pass, tests, public project page metadata.", status: "planned" },
  { id: 11, title: "Documentation and media", summary: "API docs, screenshots, demo GIF, deployment guide.", status: "planned" },
];

export const techStack: readonly { group: string; items: readonly string[] }[] = [
  { group: "Application", items: ["Next.js (App Router)", "React", "TypeScript"] },
  { group: "Interface", items: ["Tailwind CSS", "Light, dark and system themes"] },
  { group: "Data", items: ["MongoDB with Mongoose", "Zod validation"] },
  { group: "Authentication", items: ["BetterAuth", "Role-based access control"] },
  { group: "Maps and charts (planned)", items: ["Leaflet with OpenStreetMap", "Recharts"] },
  { group: "Quality", items: ["Vitest", "ESLint", "Prettier", "GitHub Actions"] },
];
