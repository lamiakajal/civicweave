# Roadmap

Work ships in phases. Phase 1 lands on `main`; every later phase is developed on its own branch and merged through a pull request. Branches are kept after merging.

| Phase | Branch | Scope | Status |
| --- | --- | --- | --- |
| 1 | `main` | Foundation: Next.js setup, design system, light/dark/system theme, domain rules, API conventions, CI, docs | Done |
| 2 | `phase-2/database-and-seed` | MongoDB connection, Mongoose models and indexes, seed script (5 departments, 20+ staff, 30+ locations, 100+ issues), `docs/database.md` | Next |
| 3 | `phase-3/authentication-and-roles` | BetterAuth, registration and login, role redirects, route protection, profile settings, demo accounts | Planned |
| 4 | `phase-4/citizen-reporting` | Report form with validation, photo upload and preview, GPS, My Reports, public issue details | Planned |
| 5 | `phase-5/issue-management` | Issue queue with search, filters, sorting and server-side pagination; verification, priority, assignment, duplicate suggestions, status history | Planned |
| 6 | `phase-6/departments-and-teams` | Department and user administration, team workload, staff task flow with notes and completion photos | Planned |
| 7 | `phase-7/map-and-location` | Leaflet map, category markers, location filters, nearby issues, area distribution, heatmap | Planned |
| 8 | `phase-8/analytics` | Admin analytics with Recharts: totals, trends, categories, departments, resolution time | Planned |
| 9 | `phase-9/notifications-and-feedback` | In-app notifications, activity history, citizen feedback, CSV export, reminders | Planned |
| 10 | `phase-10/quality-and-seo` | Accessibility pass, end-to-end tests, SEO metadata and JSON-LD, performance | Planned |
| 11 | `phase-11/docs-and-media` | API docs completion, README screenshots and demo GIF, deployment guide | Planned |

Stretch items (real-time updates, PDF reports, Bangla UI) are scheduled only after the core phases are complete.

See `docs/requirements-traceability.md` for the requirement-by-requirement mapping and `.github/phases/` for the per-phase commit plans.
