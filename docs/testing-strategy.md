# ShipRoom Accra — Testing Strategy

## Priority

Manual smoke > unit utils > CI lint/build. No Playwright in v1 CI.

## CI (`docs/github-ci.md`)

`npm ci` → `lint` → `build` on every PR.

## Manual smoke (release gate)

Run on **Vercel preview** before merge, again on **production** before doors.

| ID | Flow |
|----|------|
| M1 | `/board/accra-2026-05` loads (logged out) |
| M2 | Magic link auth |
| M3 | Check-in → `entries` row |
| M4 | Toggle needs help → Help column |
| M5 | Mentor `is_available` on strip |
| M6 | Demo ready gold styling |
| M7 | Shipped + timestamp (Accra TZ) |
| M8 | User A cannot edit B (second browser) |
| M9 | `BOARD_READ_ONLY=true` blocks writes |
| M10 | Projector legibility (quick visual) |

Verifier agent V1–V12 must PASS for release PRs.

## Unit (when Vitest added)

- `board-status.ts` mapping
- Zod schemas max lengths
- URL validator for `github_url`

## RLS integration (local)

```bash
npx supabase db reset
# run SQL tests from supabase-schema-v1 prompt
```

## Regression triggers

Full smoke after: RLS change, Realtime, auth middleware, status enum.

## Night-of

Use `docs/live-demo.md` — not full matrix unless hotfix.
