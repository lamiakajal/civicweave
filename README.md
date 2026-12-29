# CivicWeave

**From community reports to city action.**

CivicWeave is a full-stack civic issue reporting and community operations platform. Citizens report public infrastructure problems; city departments and maintenance teams verify, assign, track and resolve them in one shared workflow.

> **Status: early development (Phase 4 of 11).** The foundation, design system, shared business rules, database, sample data, authentication and citizen reporting are in place. Issue management, the map and analytics arrive phase by phase. See the [roadmap](docs/roadmap.md) and the [requirements traceability](docs/requirements-traceability.md) for exactly what is finished.
>
> All data in this project is generated sample data. It is not real city data, and the project is not affiliated with any government.

## Product preview

Screenshots, an optimized demo GIF and a link to the hosted demo video are added in the final documentation phase, captured from the finished running app (see [`docs/media`](docs/media/README.md)). No mock-ups are used in the meantime.

## What it will do

| Role | Capabilities |
| --- | --- |
| Citizen | Register, report issues with photo, address and GPS, track progress, give feedback after resolution |
| Department Manager | Verify reports, set priority, assign work to staff, review completed tasks, watch team workload (own department only) |
| Maintenance Staff | See assigned tasks, update status, add notes and completion photos, mark work done (assigned tasks only) |
| Admin | Manage users and departments, monitor all issues, view system-wide analytics |

Issue workflow: `Submitted → Under Review → Assigned → In Progress → Resolved → Closed`, with the responsible user and time recorded for every change.

### Implemented so far

- Next.js App Router project with TypeScript (strict) and Tailwind CSS v4
- Brand design system: Deep Navy `#0B1220` and Teal `#14B8A6`, Light, Dark and System themes, accessible focus and reduced-motion handling
- Responsive landing page and a public project status page
- Shared, unit-tested domain rules: roles and permission matrix, issue workflow transitions, categories, priorities, GPS validation and distance helpers
- Versioned API conventions with a consistent response envelope and `GET /api/v1/health`
- Environment validation, security headers, robots and sitemap
- MongoDB models and indexes (departments, profiles, locations, issues, status history, tasks, feedback) with a documented [database design](docs/database.md)
- A deterministic seed script that loads 120 generated issues, 5 departments, 25 maintenance staff and 30 locations
- Registration, sign-in and sign-out with BetterAuth; protected routes; server-enforced role permissions and data scope (see [`docs/security.md`](docs/security.md))
- A signed-in application shell with a role-aware dashboard (real counts from the database) and profile settings
- Citizen reporting: validated report form, GPS or manual coordinates, photo upload with in-browser resizing, similar-reports-nearby hint, a searchable and paginated reports list, and an issue page with a status timeline
- Linting, formatting, tests and a CI workflow

## Tech stack

Next.js (App Router), React, TypeScript, Tailwind CSS, MongoDB with Mongoose, BetterAuth, Zod, Vitest, ESLint, Prettier. Planned: Leaflet with OpenStreetMap, Recharts. See [`docs/decisions.md`](docs/decisions.md) for the reasoning and trade-offs.

## Architecture

One repository, one Next.js application, one Vercel project. UI components, shared domain rules and server-only code live in separate folders, with ESLint rules and `server-only` guarding the boundaries. See [`docs/architecture.md`](docs/architecture.md), including what would change for a future native mobile client.

```text
src/
  app/          routes, layouts and versioned Route Handlers (api/v1)
  components/   reusable UI and client behavior
  domain/       pure business rules shared by UI and server
  config/       brand, site and navigation configuration
  lib/          small helpers
  server/       server-only code: database, auth, validation, HTTP helpers
tests/          unit and integration tests
docs/           architecture, decisions, API, roadmap, traceability
```

## Getting started

Requirements: Node.js 20.9 or newer (22 recommended, see `.nvmrc`) and npm.

```bash
npm install
cp .env.example .env.local   # on Windows PowerShell: Copy-Item .env.example .env.local
npm run dev
```

Open <http://localhost:3000>. The pages work without a database; the database features need the setup below. `.env.local` is ignored by Git; never commit real credentials.

### Database and sample data

1. Create a free MongoDB Atlas cluster and a database user, and allow your IP address in Network Access.
2. Put the connection string in `.env.local` as `MONGODB_URI`.
3. Load the sample data:

```bash
npm run db:seed
```

4. Check the connection at <http://localhost:3000/api/v1/health/database>; it should report `"database": "ok"`.

Use `npm run db:seed:reset` to clear this app's collections and reload the data.

### Photo storage

In development photos are saved to a local `.uploads` folder (ignored by Git) and no setup is needed. In production, create a Blob store in your Vercel project and set `BLOB_READ_WRITE_TOKEN`; without it uploads are disabled and reports can still be submitted without photos.

### Authentication and demo accounts

1. Generate a secret and set `BETTER_AUTH_SECRET` in `.env.local` (`openssl rand -base64 32`, or any random string of 32+ characters). Keep `BETTER_AUTH_URL=http://localhost:3000`.
2. Everyone who registers is a Citizen. To try the other roles, choose a demo password (12+ characters), set it as `NEXT_PUBLIC_DEMO_PASSWORD`, and run:

```bash
npm run db:seed:demo
```

The sign-in page then offers one-click fill-in for the four demo accounts (Citizen, Maintenance Staff, Department Manager, Admin). The demo password is visible to every visitor by design, so use it only with sample data and never reuse a real password.

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm test` | Unit tests (Vitest) |
| `npm run check` | Lint, typecheck and tests together |
| `npm run db:seed` / `npm run db:seed:reset` | Load or reload generated sample data |
| `npm run db:seed:demo` | Create sign-in accounts for the four demo profiles |
| `npm run format` | Format with Prettier |

### Environment variables

See [`.env.example`](.env.example). `MONGODB_URI` is needed for database features and the seed, `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` are needed for sign-in; `NEXT_PUBLIC_APP_URL` sets canonical URLs and the sitemap.

## Deployment

The app is designed for Vercel: import the GitHub repository as one project, set the environment variables listed above, and use `main` as the production branch. Branches get preview deployments. Step-by-step instructions are completed in the documentation phase.

## Project workflow

Phase 1 lives on `main`. Each later phase is built on its own branch (`phase-N/<topic>`), with small, meaningful commits and a pull request merged into `main`. Branches are kept. See [CONTRIBUTING.md](CONTRIBUTING.md) and [`.github/phases`](.github/phases/README.md).

## Known limitations

- Early build: most product features are not implemented yet (see the roadmap).
- No license has been chosen yet; until one is added, all rights are reserved by the author.

## Author

Created by [Lamia Kajal](https://github.com/lamiakajal).
