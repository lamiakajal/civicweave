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

## Planned

| Area | Endpoints | Phase |
| --- | --- | --- |
| Users | Admin user management | 6 |
| Departments | CRUD and deactivate | 6 |
| Issues | `POST/GET /issues`, `GET /issues/{id}`, `POST /issues/{id}/status`, `/priority`, `/assign`, `/feedback`, `GET /issues/{id}/history`, `GET /issues/nearby` | 4–5 |
| Tasks | `GET /tasks`, `PATCH /tasks/{id}`, notes and completion photos | 6 |
| Uploads | Validated image upload | 4 |
| Map | `GET /map/issues` with filters | 7 |
| Analytics | `GET /analytics/summary`, `/trends`, `/departments` | 8 |
| Notifications | `GET /notifications`, mark as read | 9 |

A permission matrix per endpoint is added with each phase.
