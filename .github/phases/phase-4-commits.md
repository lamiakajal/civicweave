# Phase 4: Citizen reporting

Branch: `phase-4/citizen-reporting`. Goal: a validated report form with GPS and photos, a similar-reports hint, a searchable and paginated reports list, and an issue page with a status timeline.

## Start the branch

```bash
git checkout main
git pull origin main
git checkout -b phase-4/citizen-reporting
```

Copy the files from the Phase 4 delivery over your project folder (the zip contains only new and changed files), then:

```bash
npm install
npm run check
npm run build
```

## Try it

No new account is needed locally: photos are saved to a local `.uploads` folder. Sign in as the demo citizen, open `/report/new`, and submit a report with a photo; then open `/reports`.

For production, create a Blob store in the Vercel project and add its token as `BLOB_READ_WRITE_TOKEN`.

## Commits, in order

```bash
git add src/domain/attachments.ts src/domain/issue.ts src/domain/index.ts
git commit -m "feat(domain): add attachment limits and internal-note visibility"

git add src/server/uploads/image-type.ts tests/unit/uploads/image-type.test.ts
git commit -m "feat(uploads): detect image type from file content"

git add src/lib/pagination.ts src/lib/query-string.ts src/lib/search.ts tests/unit/lib/search.test.ts
git commit -m "feat(lib): add pagination, query string and search helpers"

git add src/lib/format.ts
git commit -m "feat(lib): add date and distance formatting"

git add package.json package-lock.json
git commit -m "chore(deps): add Vercel Blob SDK"

git add src/server/config/env.schema.ts .env.example .gitignore
git commit -m "feat(server): add optional blob storage token"

git add src/server/db/models/upload.ts src/server/db/models/index.ts
git commit -m "feat(db): add upload record model"

git add src/server/storage/types.ts src/server/storage/local-disk.ts src/server/storage/vercel-blob.ts src/server/storage/index.ts
git commit -m "feat(storage): add local and Vercel Blob image storage"

git add src/server/services/errors.ts src/server/http/errors.ts
git commit -m "feat(server): map service errors to API responses"

git add src/server/services/uploads.ts src/app/api/v1/uploads/route.ts 'src/app/api/v1/uploads/[key]/route.ts'
git commit -m "feat(api): add validated photo upload endpoint"

git add src/server/services/scope-filter.ts src/server/services/dashboard.ts
git commit -m "refactor(services): share the scope-to-filter mapping"

git add src/lib/validation/issue.ts src/lib/issue-types.ts
git commit -m "feat(issues): add report and list validation and shared types"

git add src/server/services/issues.ts
git commit -m "feat(services): add issue creation, listing and detail with scoping"

git add src/server/services/nearby.ts src/app/api/v1/issues/nearby/route.ts
git commit -m "feat(api): add nearby similar reports lookup"

git add src/app/api/v1/issues/route.ts 'src/app/api/v1/issues/[id]/route.ts'
git commit -m "feat(api): add issue list, create and detail endpoints"

git add src/lib/images.ts src/components/reports/photo-uploader.tsx
git commit -m "feat(reports): add photo uploader with in-browser resizing"

git add src/components/ui/select-field.tsx src/components/ui/textarea-field.tsx
git commit -m "feat(ui): add select and textarea fields"

git add src/components/reports/location-field.tsx src/components/reports/nearby-issues.tsx
git commit -m "feat(reports): add GPS location field and nearby reports hint"

git add src/components/reports/report-form.tsx 'src/app/(app)/report/new/page.tsx'
git commit -m "feat(reports): add the report form page"

git add src/components/reports/issue-list.tsx src/components/reports/pagination.tsx 'src/app/(app)/reports/page.tsx'
git commit -m "feat(reports): add searchable, paginated reports list"

git add src/components/reports/issue-timeline.tsx 'src/app/(app)/issues/[id]/page.tsx'
git commit -m "feat(reports): add issue details page with status timeline"

git add src/config/navigation.ts src/components/layout/app-shell.tsx tests/unit/config/navigation.test.ts
git commit -m "feat(layout): show navigation by role"

git add 'src/app/(app)/dashboard/page.tsx'
git commit -m "feat(app): link dashboard items and add report shortcut"

git add src/config/project.ts
git commit -m "feat(app): mark phase 4 complete on the project page"

git add docs/database.md docs/security.md docs/decisions.md
git commit -m "docs: document uploads, visibility rules and storage choice"

git add docs/api/README.md docs/roadmap.md docs/requirements-traceability.md
git commit -m "docs: update API reference, roadmap and traceability"

git add README.md .github/phases
git commit -m "docs: update README and add phase 4 plan"
```

## Push and open the pull request

```bash
git status
git push -u origin phase-4/citizen-reporting
```

Open a pull request into `main`, fill in the template, wait for CI, merge, and keep the branch.

```bash
git checkout main
git pull origin main
```

Next: Phase 5 on branch `phase-5/issue-management`.
