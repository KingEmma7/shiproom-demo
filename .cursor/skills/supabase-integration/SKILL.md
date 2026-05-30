---
name: supabase-integration
description: ShipRoom Accra Supabase — 5-table migrations, RLS, SSR clients, single realtime channel.
disable-model-invocation: true
---

# Supabase Integration — ShipRoom Accra

## Schema source

Implement exactly `docs/data-model.md` via `prompts/supabase-schema-v1.md`.

## Setup steps (when authorized to install)

```bash
npm install @supabase/supabase-js @supabase/ssr zod
npx supabase init   # if not present
```

Copy `.env.example` → `.env.local` and fill keys.

## Migration PR must include

1. `supabase/migrations/*_shiproom_v1.sql` — enums, tables, indexes, RLS, profile trigger
2. `supabase/seed.sql` — one `events` row for `accra-2026-05`
3. Updated `docs/data-model.md` if any drift
4. Verification SQL in PR description (anon read, A cannot edit B)

## Clients

```
src/lib/supabase/client.ts   # createBrowserClient
src/lib/supabase/server.ts   # createServerClient + cookies
```

Middleware session refresh only if auth routes break without it.

## Realtime

```ts
// Filter: event_id=eq.<uuid> on entries + mentor_slots
// On CHANNEL_ERROR → refetch every 20_000 ms
```

## Types

```bash
npx supabase gen types typescript --local > src/lib/database.types.ts
```

## Security

- Never import service role in `src/`
- Run `rg service_role src/` before PR

## Advisors

After migration: Supabase Dashboard → Advisors → fix ERROR level before prod.
