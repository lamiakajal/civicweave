# Security notes

What is implemented, what is deliberately not, and where each protection lives.

## Authentication and sessions

- Email and password through BetterAuth. Passwords are hashed by the library; the app never stores or logs them. Length 8 to 128 characters.
- Sessions use `HttpOnly` cookies on the same origin as the app, expiring after 7 days.
- Rate limits (stored in the database so they hold across serverless instances): 5 attempts per minute for sign-in, sign-up and password change, 60 requests per minute for other auth endpoints. The library applies rate limiting in production by default.
- The sign-in error is the same for an unknown email and a wrong password, so it cannot be used to discover which emails have accounts. Registration does say when an email may already be registered; that is a usability trade-off.
- Changing a password signs out every other device.

## Authorization

- The role lives only on the application profile (`user_profiles`), never on the auth account, and sign-up requests cannot set it. Everyone who registers is a Citizen; elevated roles are granted by an administrator (admin tools arrive in Phase 6).
- A profile is never linked to a new account by matching email. Seeded staff and admin profiles therefore cannot be taken over by registering their email address.
- Every protected Route Handler calls `authenticateApi`, which checks cross-origin writes, the session, that the account is active, and the role requirement (`evaluateAccess`). Services then apply scope (own reports, own department, assigned work), see `getIssueScope`.
- `middleware.ts` only redirects visitors without a session cookie, as a convenience. It is not the security boundary: pages and APIs verify the session themselves.
- Private pages send `noindex`.

## Request safety

- Mutating API calls are rejected when the `Origin` header names a different site.
- Post-login redirects accept only same-site paths (`safeRedirectPath`).
- All input is validated with Zod; error responses contain no stack traces or connection details.
- Security headers: `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`.

## Photo uploads

- Only signed-in citizens can upload. The file type is decided from the file's first bytes (JPEG, PNG, WebP); names and browser-reported types are ignored. SVG and other formats are rejected. Size limit 4 MB, plus per-user rate limits.
- The browser resizes and re-encodes photos before uploading, which also removes embedded metadata such as the camera's GPS position.
- A report can only attach uploads recorded for its author that are not yet attached, so a client cannot point a report at an arbitrary URL.
- Photos in production are stored on Vercel Blob with an unguessable random URL. Anyone who has a URL can open the photo; there are no per-user permissions on the files themselves. Do not put sensitive photos in a demo deployment.
- Local-disk storage is development only and the file route returns 404 in production.

## Visibility rules

- A person only sees issues inside their scope (own reports, own department, assigned work, or all for admins). A missing issue and an out-of-scope issue both return "not found".
- Internal notes in the history are hidden from citizens, who also see roles instead of staff names.
- The "similar reports nearby" check shows title, status and distance of other open reports, never who reported them.

## Demo accounts

Demo accounts share one password (`NEXT_PUBLIC_DEMO_PASSWORD`), which every visitor can see. They exist for a sample deployment with generated data only. Do not reuse a real password, and do not point a demo deployment at real data. The script refuses to run when `NODE_ENV` is `production` and refuses to adopt a pre-existing account that uses a demo email.

## Not implemented (known limitations)

- **Email verification and password reset.** Both need an email provider and are outside the assignment scope. Until they exist, a forgotten password can only be reset by an administrator working in the database.
- **Content Security Policy.** To be added with the map and upload phases, when the allowed sources are known.
- **Multi-factor authentication.**
- **Account lockout** beyond the rate limits above.
