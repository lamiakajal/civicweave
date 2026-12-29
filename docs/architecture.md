# Architecture

CivicWeave is **one Next.js App Router application in one repository, deployed as one Vercel project**. Frontend and server responsibilities are separated by folder and enforced by tooling, not by splitting the code into two deployments.

## Layers

```mermaid
flowchart TD
  Browser["Browser (React UI)"] --> Pages["src/app pages and layouts"]
  Browser -->|"fetch, same origin"| API["src/app/api/v1 Route Handlers"]
  Pages --> Server
  API --> Server
  subgraph Server["src/server (server-only)"]
    Auth["auth: sessions, role checks"]
    Services["services: business operations"]
    Validation["validation: Zod schemas"]
    DB["db: Mongoose models, queries"]
  end
  Services --> Domain["src/domain (pure rules: roles, workflow, geo)"]
  Browser --> Domain
  DB --> Mongo[("MongoDB Atlas")]
```

| Folder | Responsibility | May import |
| --- | --- | --- |
| `src/app` | Routes, layouts, Route Handlers (`api/v1`) | everything below |
| `src/components` | Reusable UI, client-side behavior | `domain`, `config`, `lib` |
| `src/domain` | Pure business rules shared by UI and server (roles, workflow transitions, geo math) | nothing from React, Next or the server |
| `src/config` | Brand, site, navigation, roadmap | `domain` |
| `src/lib` | Small framework-agnostic helpers | `domain`, `config` |
| `src/server` | Database access, authentication, authorization, validation, HTTP helpers. Marked `server-only` where it touches secrets | `domain`, `config` |
| `tests` | Unit and integration tests mirroring `src` | any |

### Enforced boundaries

- `eslint.config.mjs` forbids `src/components`, `src/lib` and `src/config` from importing `@/server/*`, and keeps `src/domain` free of React, Next and server code.
- Modules that read secrets import `server-only`, so accidentally importing them into a client component fails the build.
- Only variables prefixed `NEXT_PUBLIC_` reach the browser. Secrets live in environment variables and are never committed.

## API conventions

- Public endpoints live under `/api/v1` as Route Handlers and are documented in `docs/api/README.md`.
- Every response uses the envelope from `src/server/http/response.ts`: `{ data, meta? }` or `{ error: { code, message, details? } }`.
- Every protected operation authenticates the session, checks the role permission (`hasPermission`), then checks scope (ownership, department, assignment) in the service layer. Pages and UI hiding are never the security boundary.
- Input is validated with Zod at the boundary. Error responses never contain stack traces or secrets.
- Lists use server-side filtering, sorting and pagination.
- Server components and server actions call the same services as the Route Handlers, so there is one implementation of each business rule and no duplicate API.

## Authentication

The web app uses same-origin, cookie-based sessions through BetterAuth (`src/server/auth`). No CORS configuration is needed and cookies are `HttpOnly`. The role is stored only on the application profile and looked up per request, so a role change takes effect immediately and sign-up cannot choose a role. See `docs/security.md`.

### What would change for a native mobile app

1. Authenticate with bearer tokens instead of cookies (BetterAuth offers a bearer-token plugin), stored in the platform's secure storage.
2. Allow the mobile origin or use token-only access with an explicit CORS policy on `/api/v1`.
3. Publish an OpenAPI description of `/api/v1` so a mobile client can be generated or typed from it.
4. Add push notifications (the in-app notification records can feed them) and a pre-signed upload flow for photos.
5. Keep versioning: breaking changes go to `/api/v2`, so shipped mobile apps keep working.

The business rules already live in `src/domain` and `src/server/services`, so none of this needs a second backend.

## Data and security notes

- Timestamps are stored in UTC. Locale and time zone are configuration (`src/config/site.ts`), not assumptions in the data model.
- Public views never expose reporter personal information.
- Status changes and their history entries are written together so history cannot drift from the current status.
