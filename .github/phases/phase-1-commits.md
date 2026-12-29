# Phase 1: Foundation (pushed directly to `main`)

Branch: `main` (first push). Goal: project setup, design system, shared domain rules, API conventions, CI and documentation.

## Before the first commit

```bash
npm install            # creates package-lock.json (CI uses `npm ci`, so the lockfile must be committed)
npm run check          # lint, typecheck and tests
npm run build
git init -b main
git remote add origin https://github.com/lamiakajal/civicweave.git
```

Commands below work in Git Bash and PowerShell. Paths containing parentheses are quoted on purpose.

## Commits, in order

```bash
git add .gitignore .editorconfig .nvmrc .prettierrc .prettierignore
git commit -m "chore: add editor, formatting and ignore rules"

git add package.json package-lock.json
git commit -m "chore: add package manifest and lockfile"

git add tsconfig.json
git commit -m "chore: configure strict TypeScript"

git add next.config.ts
git commit -m "chore: configure Next.js with security headers"

git add postcss.config.mjs
git commit -m "chore: configure Tailwind CSS through PostCSS"

git add eslint.config.mjs
git commit -m "chore: configure ESLint with layer boundary rules"

git add .env.example
git commit -m "chore: add environment variable template"

git add src/domain/roles.ts
git commit -m "feat(domain): add roles and permission matrix"

git add src/domain/issue.ts
git commit -m "feat(domain): add issue categories, priorities and workflow rules"

git add src/domain/geo.ts src/domain/index.ts
git commit -m "feat(domain): add GPS validation and distance helpers"

git add vitest.config.ts tests/stubs/server-only.ts
git commit -m "chore: configure Vitest"

git add tests/unit/domain/roles.test.ts
git commit -m "test(domain): cover role permissions"

git add tests/unit/domain/issue.test.ts
git commit -m "test(domain): cover issue workflow transitions"

git add tests/unit/domain/geo.test.ts
git commit -m "test(domain): cover coordinate validation and distance"

git add src/config/brand.ts src/config/site.ts src/config/navigation.ts
git commit -m "feat(config): add brand, site and navigation configuration"

git add tests/unit/config/site.test.ts
git commit -m "test(config): cover brand and base URL handling"

git add src/server/config/env.schema.ts src/server/config/env.ts
git commit -m "feat(server): add validated environment configuration"

git add tests/unit/server/env.test.ts
git commit -m "test(server): cover environment validation"

git add src/server/http/response.ts
git commit -m "feat(server): add consistent API response helpers"

git add tests/unit/server/response.test.ts
git commit -m "test(server): cover API response helpers"

git add src/app/api/v1/health/route.ts
git commit -m "feat(api): add versioned health endpoint"

git add tests/unit/api/health.test.ts
git commit -m "test(api): cover health endpoint"

git add src/lib/utils.ts tests/unit/lib/utils.test.ts
git commit -m "feat(lib): add class name helper with tests"

git add src/app/globals.css
git commit -m "feat(ui): add design tokens and global styles"

git add src/components/ui/button.tsx
git commit -m "feat(ui): add button component"

git add src/components/ui/card.tsx src/components/ui/badge.tsx src/components/ui/container.tsx
git commit -m "feat(ui): add card, badge and container components"

git add src/components/providers/theme-provider.tsx src/components/layout/theme-toggle.tsx
git commit -m "feat(theme): add light, dark and system theme support"

git add src/components/layout/logo.tsx src/components/layout/mobile-nav.tsx src/components/layout/site-header.tsx src/components/layout/site-footer.tsx
git commit -m "feat(layout): add logo, responsive header and footer"

git add src/app/layout.tsx src/app/icon.svg
git commit -m "feat(app): add root layout, fonts and site metadata"

git add 'src/app/(public)/layout.tsx' 'src/app/(public)/page.tsx'
git commit -m "feat(app): add landing page"

git add src/config/project.ts 'src/app/(public)/project/page.tsx'
git commit -m "feat(app): add public project status page"

git add src/app/robots.ts src/app/sitemap.ts
git commit -m "feat(seo): add robots and sitemap"

git add src/app/not-found.tsx src/app/error.tsx
git commit -m "feat(app): add not-found and error pages"

git add .github/workflows/ci.yml .github/dependabot.yml
git commit -m "ci: add verification workflow and dependency updates"

git add .github/PULL_REQUEST_TEMPLATE.md .github/ISSUE_TEMPLATE .github/CODEOWNERS
git commit -m "docs(github): add pull request and issue templates"

git add docs/architecture.md docs/decisions.md docs/design-system.md
git commit -m "docs: add architecture, technology decisions and design system"

git add docs/roadmap.md docs/requirements-traceability.md docs/api/README.md docs/media/README.md
git commit -m "docs: add roadmap, requirements traceability and API conventions"

git add README.md CONTRIBUTING.md SECURITY.md .github/phases
git commit -m "docs: add README, contributing guide and phase workflow"
```

## Push

```bash
git status            # should be clean
git push -u origin main
```

Check on GitHub that the CI workflow passes. Then open the repository settings and paste the About description and topics.

Next: Phase 2 starts on branch `phase-2/database-and-seed` (see `docs/roadmap.md`).
