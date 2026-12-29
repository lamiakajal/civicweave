# API documentation

Base path: `/api/v1`. Responses are JSON. This file grows with each phase; endpoints marked *planned* are not implemented yet.

## Conventions

Success:

```json
{ "data": {}, "meta": {} }
```

Failure:

```json
{ "error": { "code": "validation_failed", "message": "Check the highlighted fields.", "details": {} } }
```

| Code | HTTP status |
| --- | --- |
| `bad_request` | 400 |
| `unauthenticated` | 401 |
| `forbidden` | 403 |
| `not_found` | 404 |
| `conflict` | 409 |
| `validation_failed` | 422 |
| `rate_limited` | 429 |
| `internal_error` | 500 |
| `service_unavailable` | 503 |

Responses send `Cache-Control: no-store`. Lists will use `page`, `pageSize`, `sort` and filter query parameters, with totals in `meta`.

## Implemented

### `GET /api/v1/health`

Liveness check. No authentication.

```json
{
  "data": {
    "status": "ok",
    "service": "CivicWeave",
    "version": "0.1.0",
    "time": "2026-12-01T10:00:00.000Z"
  }
}
```

### `GET /api/v1/health/database`

Readiness check. No authentication. Returns `{ "data": { "database": "not_configured" } }` when `MONGODB_URI` is unset, `{ "data": { "database": "ok" } }` when the database answers a ping, and a `503 service_unavailable` error when it does not. Connection details are never returned.

### `GET /api/v1/users/me`

Returns the signed-in user's profile. Requires a session.

```json
{ "data": { "id": "…", "name": "Demo Citizen", "email": "citizen.demo@sample.civicweave.test", "role": "citizen", "departmentName": null } }
```

Errors: `401 unauthenticated`.

### `PATCH /api/v1/users/me`

Updates the display name. Role and email cannot be changed here. Requires a session; requests whose `Origin` header names another site are rejected with `403 forbidden`.

```json
{ "name": "Amara Costa" }
```

Errors: `400 bad_request` (not JSON), `401 unauthenticated`, `403 forbidden`, `422 validation_failed` with `details` per field.

### Authentication endpoints (`/api/auth/*`)

Sign-up, sign-in, sign-out, session and password change are provided by BetterAuth under `/api/auth`, outside the `/api/v1` namespace because the library owns that path. The web app uses them through the BetterAuth client.

### `POST /api/v1/uploads`

Uploads one photo as `multipart/form-data` (field `file`). Citizens only. JPEG, PNG or WebP, up to 4 MB; the type is verified from the file content, not the name. Limits: 30 uploads per hour and 12 unattached photos per user.

```json
{ "data": { "id": "665f…", "url": "https://…", "contentType": "image/jpeg", "sizeBytes": 183422 } }
```

Errors: `401`, `403`, `422 validation_failed` (empty, too large or not an image), `429 rate_limited`, `503 service_unavailable` (storage not configured).

### `POST /api/v1/issues`

Submits a report. Citizens only. The report is routed to the department that owns the category, starts as `submitted`, and a history entry is written in the same transaction.

```json
{
  "category": "road_damage",
  "title": "Deep pothole near the bus stop",
  "description": "The hole is wide enough to damage tyres.",
  "address": "Near Riverside Market Junction",
  "latitude": 23.7806,
  "longitude": 90.407,
  "attachmentIds": ["665f…"]
}
```

Response `201`: `{ "data": { "id": "…", "referenceNumber": 121, "referenceCode": "CW-000121" } }`. Errors: `422 validation_failed` with per-field `details`; `503` when no department can receive the report.

### `GET /api/v1/issues`

Lists the issues the caller may see: a citizen's own reports, a manager's department, a staff member's assigned issues, or all issues for an admin. Query parameters: `page` (default 1), `pageSize` (5 to 50, default 10), `status`, `category`, `q` (partial title or address, or a reference like `CW-000042`), `sort` (`newest` or `oldest`).

```json
{ "data": [ { "id": "…", "referenceCode": "CW-000042", "title": "…", "status": "assigned", "priority": "high", "category": "drainage", "address": "…", "area": "…", "createdAt": "…" } ],
  "meta": { "page": 1, "pageSize": 10, "total": 37, "totalPages": 4 } }
```

### `GET /api/v1/issues/{id}`

One issue with its timeline and photos, if it is inside the caller's scope. Out-of-scope and missing issues both return `404`. Citizens never receive internal notes or other people's names; staff, managers and admins do.

### `GET /api/v1/issues/nearby`

Open reports of the same category within 100 m of a point, from the last 30 days. Query: `latitude`, `longitude`, `category`. Returns reference code, title, status, distance and date only.

### `GET /api/v1/uploads/{key}` (development only)

Serves photos stored on local disk in development. It returns `404` in production, where photos are served from Vercel Blob.

## Planned

| Area | Endpoints | Phase |
| --- | --- | --- |
| Users | Admin user management | 6 |
| Departments | CRUD and deactivate | 6 |
| Issues | `POST /issues/{id}/status`, `/priority`, `/assign`, `/feedback`, `GET /issues/{id}/history` | 5 / 9 |
| Tasks | `GET /tasks`, `PATCH /tasks/{id}`, notes and completion photos | 6 |
| Map | `GET /map/issues` with filters | 7 |
| Analytics | `GET /analytics/summary`, `/trends`, `/departments` | 8 |
| Notifications | `GET /notifications`, mark as read | 9 |

A permission matrix per endpoint is added with each phase.
