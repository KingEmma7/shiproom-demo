# ShipRoom Accra — Architecture

## System context

```mermaid
flowchart LR
  subgraph room [Build Night Room]
    V[Visitors read]
    B[Builders write]
    M[Mentors]
    O[Organizers]
  end
  Next[Next.js 16 on Vercel]
  SB[(Supabase Postgres + Auth + Realtime)]

  V --> Next
  B --> Next
  M --> Next
  O --> Next
  Next --> SB
```

## v1 routes (only these)

| Route | Purpose |
|-------|---------|
| `/` | Redirect → `/board/[NEXT_PUBLIC_EVENT_SLUG]` |
| `/board/[eventSlug]` | Projector + phones: columns + mentor strip |
| `/check-in/[eventSlug]` | Auth + form → upsert `entries` |
| `/api/health` | `{ ok: true, slug }` for organizers |

No separate mentor app route in v1 — mentor strip lives on board.

## Data flow

1. **SSR:** Server Component loads `events` + `entries` (not archived) + `mentor_slots` for slug.
2. **Client:** One Realtime subscription on `entries` + `mentor_slots` filtered by `event_id`.
3. **Mutations:** Server Actions with `@supabase/ssr` server client; session required unless `BOARD_READ_ONLY`.

Read Next.js 16 APIs in `node_modules/next/dist/docs/` before caching decisions.

## Folder layout

```
src/app/
  page.tsx                          # redirect
  board/[eventSlug]/page.tsx
  check-in/[eventSlug]/page.tsx
  api/health/route.ts
src/components/board/               # BoardGrid, EntryCard, MentorStrip, ShippedList
src/components/check-in/            # CheckInForm
src/lib/supabase/                   # client.ts, server.ts, middleware.ts
src/lib/board-status.ts
src/lib/env.ts                      # EVENT_SLUG, READ_ONLY flags
supabase/migrations/
```

## Dependencies (install in first build task)

```
@supabase/supabase-js @supabase/ssr zod
```

## Realtime

Single filter: `event_id=eq.<uuid>` on `entries` and `mentor_slots`.

Client fallback: `setInterval(refetch, 20_000)` if channel `CHANNEL_ERROR`.

## Auth

Magic link (recommended) via Supabase Auth. Profile trigger creates `profiles` row.

See `docs/security-boundaries.md` for demo-safe rules.

## Cross-cutting

| Concern | v1 approach |
|---------|-------------|
| Validation | Zod in Server Actions |
| Errors | Toast + log; never show SQL |
| SEO | `robots: noindex` on board |
| Timezone | Display `Africa/Accra` for shipped times |

## Related

- `docs/data-model.md` — schema
- `docs/live-demo.md` — projector runbook
- `docs/github-ci.md` — CI
- `docs/deployment.md` — Vercel
