# ShipRoom Accra — Live Demo Runbook

For **projector**, **organizer phone**, and **Build Night floor** — not local dev only.

## URLs

| Surface | Path | Notes |
|---------|------|-------|
| Main board | `/board/accra-2026-05` | Put on projector; full-screen browser |
| Check-in | `/check-in/accra-2026-05` | QR on room poster |
| Health | `/api/health` | Optional `{"ok":true}` for organizers |

Set `NEXT_PUBLIC_EVENT_SLUG=accra-2026-05` — must match `events.slug`.

## Before doors (30 min)

- [ ] Production Vercel deploy green (`deployment-check` skill)
- [ ] `events.is_live = true` in Supabase
- [ ] Organizer accounts promoted in `profiles`
- [ ] Test write: one builder check-in + help toggle + ship
- [ ] Test read: guest phone on LTE (not venue WiFi only)
- [ ] Projector: 100% zoom, hide browser chrome, dark room contrast check
- [ ] QR printed to check-in URL

## During event

- **Projector:** board route only; refresh once if realtime stalls
- **Realtime dead?** App should refetch every 20s — confirm in network tab
- **Spam row:** organizer archives via UI or `archived_at` in Supabase
- **Demo block:** sort “Demo ready” column top-to-bottom; call names from `display_name`

## Sponsor / walkthrough demo

Deploy with `BOARD_READ_ONLY=true`:

- Shows live or seeded data
- No accidental public writes from audience

## GitHub in the room

- `github_url` on entry is optional — opens in new tab
- Not required for check-in; do not block builders without repos

## Failure playbook

| Symptom | Action |
|---------|--------|
| Blank board | Check `is_live`, RLS, env vars on Vercel |
| Writes fail | Auth session? Magic link expired? |
| Stale UI | Hard refresh; check Realtime quota; polling fallback |
| Full outage | Rollback Vercel; read-only mode; paper fallback list |

## After event

- Set `is_live = false`
- Export shipped rows: `SELECT * FROM entries WHERE status = 'shipped'`
- Post recap to Cursor Ghana channels with screenshot of Shipped column
