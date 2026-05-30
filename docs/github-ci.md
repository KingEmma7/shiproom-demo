# ShipRoom Accra — GitHub & CI

Minimal CI for a one-night ship — no overbuilt pipelines.

## Repository

- Monorepo root = Next.js app
- Default branch: `main` → Vercel production
- PRs → Vercel preview deployments

## Required CI (add when implementing)

`.github/workflows/ci.yml`:

```yaml
name: CI
on:
  pull_request:
  push:
    branches: [main]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "20"
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm run build
```

Secrets: **none** for CI (no Supabase keys in GitHub Actions for v1).

## PR expectations

- One feature per PR; link user story from `docs/product-doc.md`
- Run `prompts/pr-review.md` before merge
- Preview URL from Vercel bot comment — run smoke tests there

## `github_url` field

- Optional on `entries` — builder’s repo or profile
- Validate `https://github.com/` or `https://` only
- Render as external link icon on card — never embed GitHub API in v1

## What we skip in v1

- E2E Playwright in CI (manual smoke in `docs/testing-strategy.md`)
- Semantic release bots
- Dependabot auto-merge during event week

## Branch protection (recommended)

- Require CI pass before merge to `main`
- No force-push to `main` during Build Night
