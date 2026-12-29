# Phase 3: Authentication and roles

Branch: `phase-3/authentication-and-roles`. Goal: registration and sign-in with BetterAuth, protected routes, server-enforced role permissions and data scope, a role-aware dashboard, profile settings and demo accounts.

## Start the branch

```bash
git checkout main
git pull origin main
git checkout -b phase-3/authentication-and-roles
```

Copy the files from the Phase 3 delivery over your project folder (the zip contains only new and changed files), then:

```bash
npm install
npm run check
npm run build
```

## Configure and try it

In `.env.local` set `BETTER_AUTH_SECRET` (32+ random characters) and `NEXT_PUBLIC_DEMO_PASSWORD` (12+ characters, a throwaway password), keep `MONGODB_URI` from Phase 2, then:

```bash
npm run db:seed:demo      # creates sign-in accounts for the 4 demo profiles
npm run dev               # open http://localhost:3000/login
```

## Commits, in order

```bash
git add src/config/demo.ts src/server/seed/generate.ts tests/unit/seed/generate.test.ts
git commit -m "refactor(config): share demo account definitions"

git add package.json package-lock.json
git commit -m "chore(deps): add better-auth and the MongoDB driver"

git add src/server/config/env.schema.ts tests/unit/server/env.test.ts .env.example
git commit -m "feat(server): add demo password to environment validation"

git add src/server/auth/types.ts src/server/auth/access.ts
git commit -m "feat(auth): add role-level access evaluation"

git add tests/unit/auth/access.test.ts
git commit -m "test(auth): cover access evaluation"

git add src/server/auth/scope.ts tests/unit/auth/scope.test.ts
git commit -m "feat(auth): add issue visibility scope per role"

git add src/server/auth/profile-link.ts tests/unit/auth/profile-link.test.ts
git commit -m "feat(auth): never link accounts to profiles by email"

git add src/server/http/origin.ts tests/unit/auth/origin.test.ts
git commit -m "feat(server): reject cross-origin write requests"

git add src/lib/safe-redirect.ts tests/unit/lib/safe-redirect.test.ts
git commit -m "feat(lib): restrict post-login redirects to same-site paths"

git add src/server/auth/create-auth.ts
git commit -m "feat(auth): add BetterAuth configuration with rate limits"

git add src/server/auth/auth.ts 'src/app/api/auth/[...all]/route.ts'
git commit -m "feat(auth): mount the authentication handler"

git add src/server/auth/session.ts src/server/auth/api-guard.ts
git commit -m "feat(auth): add session lookup and API guard"

git add src/middleware.ts
git commit -m "feat(auth): redirect visitors without a session cookie"

git add src/lib/auth-client.ts src/lib/validation/auth.ts src/lib/validation/form.ts tests/unit/lib/validation.test.ts
git commit -m "feat(auth): add client and shared form validation"

git add src/components/ui/text-field.tsx src/components/auth/form-alert.tsx
git commit -m "feat(ui): add accessible text field and form alert"

git add src/components/auth/login-form.tsx 'src/app/(auth)/layout.tsx' 'src/app/(auth)/login/page.tsx'
git commit -m "feat(auth): add sign-in page with demo accounts"

git add src/components/auth/register-form.tsx 'src/app/(auth)/register/page.tsx'
git commit -m "feat(auth): add registration page"

git add src/components/auth/sign-out-button.tsx src/components/layout/app-nav.tsx src/components/layout/app-shell.tsx
git commit -m "feat(layout): add signed-in application shell"

git add src/config/navigation.ts src/components/layout/site-header.tsx 'src/app/(public)/page.tsx'
git commit -m "feat(app): add sign-in and registration entry points"

git add 'src/app/(app)/layout.tsx' 'src/app/(app)/error.tsx'
git commit -m "feat(app): protect the application layout and add error state"

git add src/components/issues/status-badge.tsx
git commit -m "feat(ui): add status and priority badges"

git add src/server/services/dashboard.ts
git commit -m "feat(services): add role-scoped dashboard queries"

git add 'src/app/(app)/dashboard/page.tsx' 'src/app/(app)/dashboard/loading.tsx'
git commit -m "feat(app): add role-aware dashboard"

git add src/server/services/profile.ts src/app/api/v1/users/me/route.ts
git commit -m "feat(api): add current-user profile endpoint"

git add src/components/settings/profile-form.tsx src/components/settings/password-form.tsx 'src/app/(app)/settings/page.tsx'
git commit -m "feat(app): add profile settings and password change"

git add scripts/seed-demo-accounts.ts
git commit -m "feat(seed): add demo account script"

git add src/config/project.ts
git commit -m "feat(app): mark phase 3 complete on the project page"

git add docs/security.md
git commit -m "docs: add security notes"

git add docs/roadmap.md docs/requirements-traceability.md docs/api/README.md docs/architecture.md docs/decisions.md
git commit -m "docs: update roadmap, traceability, API and architecture"

git add README.md .github/phases
git commit -m "docs: update README and add phase 3 plan"
```

## Push and open the pull request

```bash
git status
git push -u origin phase-3/authentication-and-roles
```

Open a pull request into `main`, fill in the template, wait for CI, merge, and keep the branch.

```bash
git checkout main
git pull origin main
```

Next: Phase 4 on branch `phase-4/citizen-reporting`.
