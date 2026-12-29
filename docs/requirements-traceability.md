# Requirements traceability

Maps every requirement of the assignment brief (source: *PROJECT 01 — CivicPulse*, working name before the product was renamed to CivicWeave) to the place in the app that satisfies it.

- **Scope**: `O` Original (mandatory), `A` Advanced addition, `B` Bonus challenge.
- **Status**: `Done` shipped and tested, `Partial` started, `Planned`.
- Original requirements are never dropped because an advanced item is smaller or later. Where the two documents disagree, the original wins (see "Specification conflicts" below).

## Roles and capabilities (brief §2, §5)

| ID | Requirement | Scope | Where it lives | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| R1 | Four roles: Admin, Department Manager, Maintenance Staff, Citizen | O | `src/domain/roles.ts` | 1 | Done |
| R2 | Permission matrix per role | O | `src/domain/roles.ts` (role level), `src/server/auth/access.ts`, `scope.ts` (scope level) | 1 / 3 | Done |
| R3 | Citizens manage only their own reports | O | `getIssueScope`, `scopeToFilter`, issue services | 3 / 4 | Done |
| R4 | Staff update only assigned tasks | O | Server service assignment checks, `/api/v1/tasks` | 6 | Planned |
| R5 | Managers manage only their own department's issues | O | Scope rule `getIssueScope` (done), issue services | 3 / 5 | Partial |
| R6 | Only authorized users verify or close reports | O | `src/domain/issue.ts` transitions + server enforcement | 1 / 5 | Partial |
| R7 | All critical permissions enforced on the server | O | `src/server/auth/**`, Route Handlers | 3–6 | Partial |

## A. Authentication and authorization (brief §3A)

| ID | Requirement | Scope | Where it lives | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| A1 | Registration and login | O | `/register`, `/login`, BetterAuth | 3 | Done |
| A2 | Role-based dashboards | O | `/dashboard`, content and scope by role | 3 | Done |
| A3 | Protected routes | O | `src/middleware.ts` plus `requireUser` in the app layout | 3 | Done |
| A4 | Server-side authorization | O | `src/server/auth/**`, `authenticateApi` | 3 | Done |
| A5 | User profile management | O | `/settings`, `/api/v1/users/me` | 3 | Done |
| A6 | Password security | O | BetterAuth password hashing, rate limiting, `docs/security.md` | 3 | Done |
| A7 | Permission-based access control | O | `hasPermission`, `evaluateAccess`, `getIssueScope` | 3 | Done |

## B. Issue reporting (brief §3B)

| ID | Requirement | Scope | Where it lives | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| B1 | Title, description, category, image, address, GPS, date, reporter, status | O | Issue model, `/report/new`, `POST /api/v1/issues` | 2 / 4 | Done |
| B2 | Six categories | O | `ISSUE_CATEGORIES` in `src/domain/issue.ts` | 1 | Done |
| B3 | Image upload and preview | O / A | `POST /api/v1/uploads`, `PhotoUploader` | 4 | Done |
| B4 | GPS and image validation | O | `src/domain/geo.ts`, `detectImageType`, Zod schemas | 1 / 4 | Done |
| B5 | Address search or movable pin when GPS is unavailable | A | Manual coordinates and address field (done); movable map pin follows with the map | 4 / 7 | Partial |

## C. Issue management (brief §3C)

| ID | Requirement | Scope | Where it lives | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| C1 | All issues list, issue details page | O | `/reports` (scoped list), `/issues/[id]`; manager actions in Phase 5 | 4 / 5 | Partial |
| C2 | Issue verification | O | `/api/v1/issues/[id]/verify` | 5 | Planned |
| C3 | Priority assignment (Low, Normal, High, Urgent) | O / A | `ISSUE_PRIORITIES`, priority endpoint | 1 / 5 | Partial |
| C4 | Department assignment | O | Assignment endpoint | 5 | Planned |
| C5 | Duplicate issue detection (suggestions, human confirmation) | O | Nearby + category + time matching, `isWithinRadius` | 5 | Planned |
| C6 | Status workflow Submitted → Under Review → Assigned → In Progress → Resolved → Closed | O | `TRANSITIONS` in `src/domain/issue.ts` | 1 | Done |
| C7 | Every status change stores actor and timestamp; history preserved | O | `status_history` collection (model and seed done), written in the same transaction as the change | 2 / 5 | Partial |

## D. Departments and teams (brief §3D)

| ID | Requirement | Scope | Where it lives | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| D1 | Create, update, deactivate departments | O | `/admin/departments` | 6 | Planned |
| D2 | Assign managers, add staff, manage members | O | `/admin/users`, `/manager/team` | 6 | Planned |
| D3 | Assign maintenance tasks | O | Task endpoints | 6 | Planned |
| D4 | Monitor workloads, completed and pending work | O | Team workload view | 6 | Planned |
| D5 | Staff tasks: status, notes, completion photos, mark complete | O | `/tasks` | 6 | Planned |

## E. Map and location (brief §3E)

| ID | Requirement | Scope | Where it lives | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| E1 | Interactive map of reported issues | O | `/map`, Leaflet | 7 | Planned |
| E2 | GPS-based locations | O | Browser GPS in `LocationField`, validated by `src/domain/geo.ts` | 1 / 4 | Done |
| E3 | Location filtering | O | Map and list filters | 7 | Planned |
| E4 | Nearby issue detection | O | `2dsphere` index, `GET /api/v1/issues/nearby`, shown on the report form | 2 / 4 | Done |
| E5 | Area-wise distribution | O | Map and analytics | 7 / 8 | Planned |
| E6 | Category-based markers | O | Marker styles per category | 7 | Planned |
| E7 | Heatmap | B | Map layer | 7 | Planned |

## F. Analytics (brief §3F)

| ID | Requirement | Scope | Where it lives | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| F1 | Totals: reported, pending, resolved, active tasks | O | `/admin/analytics` | 8 | Planned |
| F2 | Department-wise reports and performance | O | Charts and table | 8 | Planned |
| F3 | Average resolution time | O | Aggregation endpoint | 8 | Planned |
| F4 | Monthly trend and category distribution | O | Recharts | 8 | Planned |
| F5 | Interactive charts with exact values | O / A | Recharts plus data tables | 8 | Planned |
| F6 | Department ranking, citizen satisfaction | B | Analytics | 8 / 9 | Planned |

## Advanced requirements (brief §4)

| ID | Requirement | Scope | Phase | Status |
| --- | --- | --- | --- | --- |
| V1 | Advanced search and filtering, date range, priority filter | O | 5 | Planned |
| V2 | Debounced search | O | 5 | Planned |
| V3 | Sorting and server-side pagination | O | 4 / 5 | Partial |
| V4 | Form validation (Zod, shared client and server) | O | 3–4 | Done |
| V5 | Notification system | O | 9 | Planned |
| V6 | Activity history | O | 5 / 9 | Planned |
| V7 | Responsive dashboard | O | 1 → all | Partial |
| V8 | Loading, error, empty and success states | O | 1 → all | Partial |

## Bonus challenges (brief §6)

| Bonus | Phase | Status |
| --- | --- | --- |
| Real-time notifications | 9 (stretch) | Planned |
| Automatic duplicate detection | 5 (suggestions) | Planned |
| Heatmap | 7 | Planned |
| Department ranking | 8 | Planned |
| Citizen satisfaction analytics | 9 | Planned |
| Automated maintenance reminders | 9 (stretch) | Planned |
| PDF issue report | 9 (stretch) | Planned |
| Dark Mode (Light, Dark, System) | 1 | Done |

## Minimum data (brief §7)

| Requirement | Phase | Status |
| --- | --- | --- |
| 4 roles | 1 | Done |
| 5 departments | 2 | Done |
| 100 issues | 2 | Done |
| 20 maintenance staff | 2 | Done |
| 30 sample locations | 2 | Done |

All seeded data is generated and labeled as sample data.

## Expected pages (brief §8)

| Page | Route | Phase | Status |
| --- | --- | --- | --- |
| Landing | `/` | 1 | Done |
| Login and registration | `/login`, `/register` | 3 | Done |
| Citizen dashboard | `/dashboard` | 3 | Done |
| Create issue | `/report/new` | 4 | Done |
| My reports | `/reports` | 4 | Done |
| Issue details | `/issues/[id]` | 5 | Planned |
| Department dashboard | `/manager` | 5 | Planned |
| Issue management | `/manager/issues` | 5 | Planned |
| Team management | `/manager/team` | 6 | Planned |
| Admin dashboard | `/admin` | 6 | Planned |
| Analytics dashboard | `/admin/analytics` | 8 | Planned |
| User management | `/admin/users` | 6 | Planned |
| Profile settings | `/settings` | 3 | Done |

## Submission checklist (brief §10)

| Item | Status |
| --- | --- |
| Working application | In progress |
| Complete source code | In progress |
| Public GitHub repository | Created (public) |
| Live deployment link | Planned (owner connects Vercel) |
| Database design | Done, `docs/database.md` |
| API documentation | Started, `docs/api/README.md` |
| README | Started |
| Demo credentials for all four roles | Done (sample accounts; see README and `docs/security.md`) |

## Specification conflicts and how they were resolved

1. **Tagline**: the advanced proposal says "Report it. Track it. Get it resolved."; the owner chose "From community reports to city action." — the owner's choice is used.
2. **Name**: the specs say CivicPulse; the product is now **CivicWeave**. The name is read from `src/config/brand.ts`.
3. **Database**: the advanced proposal suggests PostgreSQL/PostGIS; the original brief leaves the database to the developer. MongoDB is used (see `docs/decisions.md`).
4. **Nearby and duplicate detection, heatmap**: the original brief makes nearby issue detection and duplicate detection core, while the advanced proposal lists them as stretch. They stay in the core plan.
5. **Deadline**: the brief says the date is "to be announced", while a Discord note mentions 25 November 2026, 11:59 PM. Confirm the current deadline with the mentor.
