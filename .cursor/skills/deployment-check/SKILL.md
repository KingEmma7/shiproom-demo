---
name: deployment-check
description: ShipRoom Accra pre-deploy checklist for Vercel and Supabase before Build Night or production promote.
disable-model-invocation: true
---

# Deployment Check — ShipRoom Accra

## When to use

- Before merging release PR to `main`
- Before promoting Vercel production on event day
- After Supabase migration to production project

## Automated gates

Run and capture output:

```bash
npm run lint
npm run build
```

Fail closed — do not deploy on red build.

## Environment

- [ ] `NEXT_PUBLIC_SUPABASE_URL` set on Vercel (Production + Preview)
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY` set
- [ ] `SUPABASE_SERVICE_ROLE_KEY` only on server env, never `NEXT_PUBLIC_*`
- [ ] Production Supabase project matches organizer-approved project ID

## Database

- [ ] All migrations applied to production
- [ ] RLS enabled on every app table
- [ ] Seed data for current `events` row (Build Night Accra slug)
- [ ] Test organizer account exists

## Smoke tests (manual)

Perform against **preview URL** first, then production:

| # | Flow | Pass |
|---|------|------|
| 1 | Anonymous visitor loads board | |
| 2 | Builder checks in (name + project) | |
| 3 | Toggle “needs help” — visible on board + mentor view | |
| 4 | Mentor marks available | |
| 5 | Mark demo ready | |
| 6 | Mark shipped — appears in Shipped column (`entries.status`) | |
| 7 | Hard refresh — SSR snapshot matches DB | |

## Performance (light)

- [ ] Board loads &lt;3s on 4G (organizer phone test)
- [ ] Realtime update &lt;2s for help toggle

## Rollback plan

Document in PR:

- Previous Vercel deployment ID to promote
- Migration down script path (if any)

## Sign-off

- [ ] `docs/deployment.md` reflects any new env or URL
- [ ] `docs/repo-memory.md` updated with deploy date + URL

Follow `prompts/deploy-production.md` for agent step-by-step.
