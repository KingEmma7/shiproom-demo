# Prompt — Deploy to Vercel (ShipRoom Accra)

> **Production release:** use `prompts/deploy-production.md` instead.

Use before promoting to production for Build Night.

---

Deploy **ShipRoom Accra** to Vercel with Supabase production aligned.

## Target

```
<branch_or_commit>
<preview_or_production>
```

## Workflow

1. Load `.cursor/skills/deployment-check/SKILL.md`
2. Read `docs/deployment.md`

## Pre-flight

```bash
npm run lint
npm run build
```

- [ ] No secrets in git diff
- [ ] Migrations applied to target Supabase project
- [ ] `events.is_live` correct for go-live
- [ ] Env vars on Vercel: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Deploy steps

1. Merge approved PR to `main` (or deploy preview branch for QA)
2. Confirm Vercel deployment succeeded
3. Open `/board/<eventSlug>` on deployment URL
4. Run smoke M1–M10 from `docs/testing-strategy.md`
5. Record production URL in `docs/repo-memory.md`

## Rollback plan

Document:

- Previous deployment ID in Vercel
- Whether a migration was applied (link down migration)

If board broken during event: **rollback Vercel first**, then assess DB.

## Post-deploy

- Share URL with Cursor Ghana organizers
- Monitor Supabase connection count first 15 minutes

## Output

```markdown
## Deployment record
- URL:
- Commit:
- Supabase project id (name only):
- Smoke: pass/fail
- Rollback:
```

Do not print secret values in the record.
