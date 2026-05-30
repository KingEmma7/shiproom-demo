# ShipRoom Accra — Repo Memory

## Project

Live build board for **Cursor Build Night Accra** · Cursor Ghana Community.

## Current state

| Area | Status |
|------|--------|
| Cursor OS | ✅ v2 |
| Mock UI v1 | ✅ Full board at `/` with local state |
| Next.js | ✅ 16.2.6, React 19, Tailwind 4 |
| Supabase | ⏳ Not connected |
| Auth | ⏳ Mock only (no sign-in) |
| Vercel | ⏳ Deployable (`npm run build` passes) |

## Mock v1 features

- Hero, mentor strip, project wall, add form, help board, demo lineup, shipped list, activity feed
- Stages: idea → building → needs_help → polishing → demo_ready → shipped
- Actions: add, edit, stage change, request/claim help, demo ready, shipped
- Data: `src/lib/mock-data.ts` + `src/lib/shiproom-store.tsx` (in-memory)

## Next steps

1. `prompts/supabase-schema-v1.md`
2. Replace store with Supabase + auth per `prompts/build-v1.md`
3. `prompts/deploy-production.md`

## Event slug

`accra-2026-05`

## Changelog

| Date | Note |
|------|------|
| 2026-05-30 | OS v1 + v2 |
| 2026-05-30 | Mock-data ShipRoom UI shipped |
