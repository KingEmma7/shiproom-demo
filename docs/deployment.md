# ShipRoom Accra — Deployment

## Vercel

| Setting | Value |
|---------|-------|
| Framework | Next.js |
| Build | `npm run build` |
| Install | `npm ci` |
| Node | 20.x |

Connect GitHub repo → auto deploy `main` to production, PRs to preview.

## Environment variables

| Variable | Preview | Production |
|----------|---------|------------|
| `NEXT_PUBLIC_SUPABASE_URL` | ✓ | ✓ |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✓ | ✓ |
| `NEXT_PUBLIC_EVENT_SLUG` | `accra-2026-05` | same |
| `BOARD_READ_ONLY` | optional `true` for demo | `false` live night |

Copy from `.env.example`. Never commit values.

## Supabase alignment

1. Create project (region close to Ghana if available)
2. Apply migrations from `supabase/migrations/`
3. Run seed for `events` row
4. Enable Email provider (magic link)
5. Promote organizer emails in `profiles` before doors

Use **same** Supabase project for preview + prod in v1 (simpler) OR branch DB if team already uses branching — document choice in `decision-log.md`.

## Deploy sequence

1. `npm run lint && npm run build` locally
2. Merge to `main` → wait for Vercel green
3. Run smoke on production URL (`docs/testing-strategy.md` M1–M8)
4. Follow `docs/live-demo.md` for projector

## Rollback

Vercel → Deployments → Promote previous. If bad migration applied, run down SQL or restore backup before re-promote.

## GitHub

CI per `docs/github-ci.md` — lint + build on PR.

## Post-event

- `events.is_live = false`
- Export: `SELECT display_name, title, shipped_at FROM entries WHERE status = 'shipped'`

## Agent prompt

`prompts/deploy-production.md`
