# Deploy ShipRoom Accra to production (final)

Copy for release to **Vercel + Supabase** before or during Build Night.

---

Deploy **ShipRoom Accra** for live use at Cursor Build Night Accra.

## Read

- `docs/deployment.md`
- `docs/live-demo.md`
- `docs/security-boundaries.md`
- `.cursor/skills/deployment-check/SKILL.md`

## Preconditions

- [ ] `prompts/supabase-schema-v1.md` applied to target Supabase project
- [ ] `prompts/build-v1.md` merged; `main` builds green
- [ ] Organizers exist: `profiles.role = 'organizer'` for 2+ emails
- [ ] `events.slug = accra-2026-05` and `is_live = true` when opening doors

## Local gate

```bash
npm ci
npm run lint
npm run build
rg -i "service_role" src/   # must be empty
```

## Vercel env (Production + Preview)

Set in dashboard (names from `.env.example`):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_EVENT_SLUG=accra-2026-05`
- `BOARD_READ_ONLY=false` (production night); `true` for sponsor rehearsal

## GitHub

- Ensure `.github/workflows/ci.yml` per `docs/github-ci.md` passes on `main`
- Push: `git push origin main` (user executes)

## Deploy

1. Merge release PR to `main`
2. Confirm Vercel production deployment **Ready**
3. Note URL: `https://<project>.vercel.app/board/accra-2026-05`

## Smoke on production (required evidence)

| # | Test | Pass? |
|---|------|-------|
| 1 | Board loads logged out | |
| 2 | Magic link sign-in | |
| 3 | Check-in creates entry | |
| 4 | Needs help on board column | |
| 5 | Mentor availability toggle | |
| 6 | Demo ready styling | |
| 7 | Shipped + timestamp | |
| 8 | Phone on LTE (not only WiFi) | |

## Live demo

- Projector URL: `/board/accra-2026-05`
- QR to `/check-in/accra-2026-05`
- Follow `docs/live-demo.md`

## Rollback

Record before deploy:

- Previous Vercel deployment ID: ___________
- Last known-good git SHA: ___________

If P0 during event: **promote previous deployment first**, then fix forward.

## Post-deploy

Update `docs/repo-memory.md` with production URL and date.

**Do not** print secret values in chat or docs.

Output:

```markdown
## ShipRoom production deploy
- URL:
- SHA:
- Smoke: pass/fail
- Rollback target:
- Organizer sign-off: pending/done
```
