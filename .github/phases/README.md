# Phase workflow

Every phase has a plan file in this folder listing its branch name, the commits to make in order, and the checks to run. The plan is a guide: a commit is made once its files are in place and the checks pass.

## Starting a phase (Phase 2 and later)

```bash
git checkout main
git pull origin main
git checkout -b phase-N/<topic>
```

## During the phase

1. Copy the files from the phase delivery into the repository.
2. Run `npm install` if `package.json` changed, then `npm run check`.
3. Make the commits from the phase plan one by one (`git add <files>`, `git commit -m "<message>"`).
4. Push the branch: `git push -u origin phase-N/<topic>`.

## Finishing a phase

1. Open a pull request into `main` on GitHub. Fill in the template.
2. Wait for the CI checks to pass.
3. Merge the pull request. Keep the branch; do not delete it.
4. Update your local `main`: `git checkout main && git pull origin main`.

## Phase index

| Phase | Plan |
| --- | --- |
| 1 | [phase-1-commits.md](phase-1-commits.md) (pushed directly to `main`) |
| 2 | [phase-2-commits.md](phase-2-commits.md) (branch `phase-2/database-and-seed`) |
| 3 | [phase-3-commits.md](phase-3-commits.md) (branch `phase-3/authentication-and-roles`) |
| 4 | [phase-4-commits.md](phase-4-commits.md) (branch `phase-4/citizen-reporting`) |
