# Contributing and workflow

## Branches

- `main` is always deployable and protected by CI.
- Each phase uses its own branch named `phase-N/<topic>` (for example `phase-2/database-and-seed`). Branches are not deleted after merging.
- Merge into `main` through a pull request using the template in `.github/PULL_REQUEST_TEMPLATE.md`.

## Commits

Small, focused commits using [Conventional Commits](https://www.conventionalcommits.org/): `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `ci`, with an optional scope, for example `feat(api): add issue status endpoint`.

## Before opening a pull request

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Rules of the codebase

- Never import `src/server/*` from components, `lib` or `config`. ESLint enforces this.
- Every protected server operation checks authentication, role permission and scope (ownership, department or assignment).
- Validate all input with Zod at the boundary; do not return stack traces or secrets in errors.
- Never commit secrets, real personal data or real city data.
- Comment only to explain non-obvious reasoning.
