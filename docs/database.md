# Database design

MongoDB (Atlas) with Mongoose. Models live in `src/server/db/models`; only server code may import them.

## Entity relationships

```mermaid
erDiagram
  DEPARTMENT ||--o{ USER_PROFILE : employs
  DEPARTMENT ||--o{ ISSUE : "is responsible for"
  DEPARTMENT ||--o{ TASK : owns
  USER_PROFILE ||--o{ ISSUE : reports
  USER_PROFILE ||--o{ ISSUE : "is assigned"
  LOCATION ||--o{ ISSUE : "is the site of"
  ISSUE ||--o{ STATUS_HISTORY : records
  ISSUE ||--o| TASK : "is worked via"
  ISSUE ||--o| FEEDBACK : receives
  USER_PROFILE ||--o{ STATUS_HISTORY : "acts in"
  USER_PROFILE ||--o{ TASK : "is assigned"
  USER_PROFILE ||--o{ FEEDBACK : writes
```

## Collections

| Collection | Purpose | Key fields |
| --- | --- | --- |
| `departments` | Five or more responsible departments; deactivated, never deleted | `code` (unique), `name`, `managerId`, `active` |
| `user_profiles` | One profile per person with role and department; linked to the auth account by `authUserId` once authentication lands | `email` (unique), `role`, `departmentId`, `active`, `isDemo` |
| `locations` | Named places used by sample data and the map | `name`, `area`, `point` (GeoJSON) |
| `issues` | Reports | `referenceNumber` (unique), `category`, `priority`, `status`, `departmentId`, `reporterId`, `assigneeId`, `location` (GeoJSON), `attachments[]` |
| `status_history` | Append-only audit trail of every status change | `issueId`, `fromStatus`, `toStatus`, `actorId`, `actorRole`, `note`, `internal` |
| `tasks` | Maintenance work for an assigned issue | `issueId`, `assigneeId`, `assignedById`, `status`, `notes[]` |
| `feedback` | Citizen rating after resolution, one per issue | `issueId` (unique), `citizenId`, `rating` 1–5 |
| `uploads` | One record per stored photo; a report can attach only its author's unattached uploads | `uploaderId`, `url`, `contentType`, `sizeBytes`, `attachedIssueId` |
| `counters` | Atomic sequences, used for public reference numbers (`CW-000042`) | `_id`, `seq` |

## Design decisions

- **Why `user_profiles` and not a `users` collection.** Credentials, sessions and accounts belong to the authentication library (Phase 3). Profiles hold application data (role, department) and link to the auth user. Sample people have no `authUserId` and cannot sign in.
- **Integrity without foreign keys.** MongoDB does not enforce references, so the service layer validates that referenced documents exist and are in scope, unique indexes prevent duplicates, and a status change plus its history entry are written in one transaction (Atlas runs replica sets, which support transactions).
- **Reports are routed on creation.** A new issue gets the default department for its category (`src/domain/department.ts`); a manager can reassign it. That is what lets a manager see "their department's" submitted issues.
- **Internal notes.** History and task notes carry an `internal` flag. Citizen-facing queries must filter `internal: false`.
- **Coordinates.** Stored as GeoJSON `[longitude, latitude]` and validated with `isPlausibleCoordinates` (range check, and rejects exactly 0,0). A `2dsphere` index powers nearby-issue and duplicate lookups.
- **Photos.** Files live in Vercel Blob (production) or a local `.uploads` folder (development); the database stores only metadata. Orphaned files (uploaded but never attached to a report) are not deleted yet; a cleanup job is a known limitation.
- **Time.** All dates are stored in UTC.

## Indexes

| Collection | Index | Serves |
| --- | --- | --- |
| `issues` | `departmentId, status, createdAt` | Department queues |
| `issues` | `reporterId, createdAt` | My Reports |
| `issues` | `assigneeId, status` | Staff tasks |
| `issues` | `status, priority, createdAt` | Priority and status filters |
| `issues` | `category, createdAt`, `area` | Category and area filters |
| `issues` | `location` (2dsphere) | Nearby issues, duplicate suggestions, map |
| `issues` | text on `title, description, address` | Search |
| `status_history` | `issueId, createdAt` | Issue timeline |
| `tasks` | `assigneeId, status`; `departmentId, status` | Workload views |
| `user_profiles` | `role, departmentId, active`; partial unique `authUserId` | Team lists, auth linking |
| `uploads` | `uploaderId, attachedIssueId, createdAt` | Upload limits, attaching photos |

## Sample data

`npm run db:seed` loads generated, fictional data from `src/server/seed/generate.ts`. It is deterministic (same seed, same data) and meets the assignment minimums.

| Item | Count |
| --- | --- |
| Roles | 4 |
| Departments | 5 |
| People | 71 (1 admin, 5 managers, 25 maintenance staff, 40 citizens) |
| Locations | 30 |
| Issues | 120, covering every workflow status |
| Status history entries | about 480, all valid transitions by permitted roles |
| Tasks | one per assigned-or-later issue |
| Feedback | on a share of closed issues |
| Near-duplicate pairs | 6, so duplicate suggestions have something to find |

Notes:

- Every person, address and report is fictional. Names and `@sample.civicweave.test` emails are invented, and places are labeled "Sample City".
- Coordinates are scattered around a configurable center (`SEED_CENTER_LAT`, `SEED_CENTER_LNG`, `SEED_RADIUS_KM`). The default center is only so the map has a realistic area; nothing here is real city data.
- Four demo profiles (admin, manager, staff, citizen) are marked `isDemo`. Sign-in accounts for them are created in the authentication phase.
- Sample issues have no photos yet; uploads arrive with the reporting phase.

### Running the seed

```bash
npm run db:seed          # fails if the database already has data
npm run db:seed:reset    # clears this app's collections, then reloads
```

The script reads `.env.local` and only touches the collections listed above in the database named by `MONGODB_DB_NAME`. It refuses to reset when `NODE_ENV` is `production`.
