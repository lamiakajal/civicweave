# Phase 2: Database and sample data

Branch: `phase-2/database-and-seed`. Goal: MongoDB connection, Mongoose models and indexes, a deterministic seed with the assignment's minimum data, and the database documentation.

## Start the branch

```bash
git checkout main
git pull origin main
git checkout -b phase-2/database-and-seed
```

Copy the files from the Phase 2 delivery over your project folder (the zip contains only new and changed files), then:

```bash
npm install
npm run check
npm run build
```

Set `MONGODB_URI` in `.env.local` (see the README), then load the sample data and confirm the connection:

```bash
npm run db:seed
npm run dev        # open http://localhost:3000/api/v1/health/database
```

## Commits, in order

```bash
git add src/domain/department.ts src/domain/task.ts src/domain/index.ts
git commit -m "feat(domain): add departments, category routing and task statuses"

git add src/domain/issue.ts
git commit -m "feat(domain): add public issue reference codes"

git add tests/unit/domain/department.test.ts
git commit -m "test(domain): cover department routing and reference codes"

git add src/server/http/response.ts tests/unit/server/response.test.ts
git commit -m "feat(server): add service-unavailable API error"

git add package.json package-lock.json
git commit -m "chore(deps): add mongoose, tsx and database seed scripts"

git add src/server/config/env.schema.ts tests/unit/server/env.test.ts .env.example
git commit -m "feat(server): validate optional seed settings in environment"

git add src/server/db/connection.ts
git commit -m "feat(db): add cached MongoDB connection helper"

git add src/server/db/models/department.ts src/server/db/models/user-profile.ts
git commit -m "feat(db): add department and user profile models"

git add src/server/db/models/location.ts
git commit -m "feat(db): add location model with geospatial index"

git add src/server/db/models/issue.ts
git commit -m "feat(db): add issue model with query indexes"

git add src/server/db/models/status-history.ts
git commit -m "feat(db): add append-only status history model"

git add src/server/db/models/task.ts src/server/db/models/feedback.ts
git commit -m "feat(db): add task and feedback models"

git add src/server/db/models/counter.ts
git commit -m "feat(db): add atomic counter for issue reference numbers"

git add src/server/db/models/index.ts
git commit -m "feat(db): export models from a single entry point"

git add src/app/api/v1/health/database/route.ts
git commit -m "feat(api): add database readiness endpoint"

git add src/server/seed/generate.ts
git commit -m "feat(seed): add deterministic sample data generator"

git add tests/unit/seed/generate.test.ts
git commit -m "test(seed): cover sample data volume and integrity"

git add scripts/seed.ts
git commit -m "feat(seed): add seed script with reset option"

git add src/config/project.ts
git commit -m "feat(app): mark phase 2 complete on the project page"

git add docs/database.md
git commit -m "docs: add database design and sample data notes"

git add docs/roadmap.md docs/requirements-traceability.md docs/api/README.md
git commit -m "docs: update roadmap, traceability and API reference"

git add README.md .github/phases
git commit -m "docs: update README and add phase 2 plan"
```

## Push and open the pull request

```bash
git status                                   # should be clean
git push -u origin phase-2/database-and-seed
```

On GitHub open a pull request from `phase-2/database-and-seed` into `main`, fill in the template, wait for CI, then merge. Do not delete the branch.

```bash
git checkout main
git pull origin main
```

Next: Phase 3 on branch `phase-3/authentication-and-roles`.
