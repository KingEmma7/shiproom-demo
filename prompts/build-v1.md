# Build ShipRoom Accra v1 (final)

Copy this entire prompt into a new agent session to implement the app.

---

Build **ShipRoom Accra** — the live build board for **Cursor Build Night Accra** (Cursor Ghana Community).

## Outcome

A deployable Next.js app where the room sees on one board:

- who is building (`entries` in Building column)
- what they are building (title + pitch on card)
- who needs help (Needs help column — **always visible**, not in a modal)
- which mentors are available (`mentor_slots` strip)
- demo-ready projects (Demo ready column)
- what shipped (Shipped column, `shipped_at` time in Africa/Accra)

## Read first

1. `docs/product-doc.md`
2. `docs/data-model.md` (5 tables — assume Supabase already migrated)
3. `docs/architecture.md`
4. `docs/ui-system.md` (follow banned aesthetics — **no neon/cyberpunk/gradients**)
5. `docs/security-boundaries.md`
6. `.cursor/rules/*.mdc`

## Prerequisites

- Supabase schema applied per `prompts/supabase-schema-v1.md`
- `.env.local` from `.env.example` filled

## Install (allowed in this task)

```bash
npm install @supabase/supabase-js @supabase/ssr zod
```

## Implement (in order)

### A. Foundation

- `src/lib/env.ts` — `EVENT_SLUG`, `READ_ONLY` from env
- `src/lib/board-status.ts` — labels + column mapping
- `src/lib/supabase/server.ts` + `client.ts` per `@supabase/ssr` docs
- `src/app/globals.css` — CSS variables from ui-system

### B. Board (projector-first)

- `src/app/page.tsx` → redirect `/board/${EVENT_SLUG}`
- `src/app/board/[eventSlug]/page.tsx` — SSR fetch `events`, `entries`, `mentor_slots`
- Components: `BoardShell`, `MentorStrip`, `BoardColumn`, `EntryCard`, `ShippedList`
- Client wrapper: Realtime on `entries` + `mentor_slots` with 20s polling fallback
- Respect `BOARD_READ_ONLY` — hide mutation controls

### C. Check-in

- `src/app/check-in/[eventSlug]/page.tsx` — magic link auth + form
- Fields: display_name, title, pitch; optional github_url
- Server Action: upsert `entries` for `(event_id, profile_id)`
- Status toggles on own card: building / needs_help / demo_ready / shipped

### D. Health

- `src/app/api/health/route.ts` → `{ ok: true, slug: eventSlug }`

### E. Metadata

- `layout.tsx` title “ShipRoom · Cursor Build Night Accra”
- `robots` noindex on board routes

## Constraints

- Next.js **16** — read `node_modules/next/dist/docs/` before APIs
- Tailwind v4 + tokens only in components
- **No** service role in `src/`
- **No** extra tables, routes, or UI libraries
- **No** separate `/mentors` page in v1

## Verify before done

Run `.cursor/agents/verifier.md` — must output **READY**.

```bash
npm run lint && npm run build
```

Update `docs/repo-memory.md`.

## Do not

- Re-scaffold Supabase from scratch if migrations exist
- Add shadcn, framer-motion, or dark neon theme
- Build multi-event admin UI

When complete, say: “Ready for `prompts/deploy-production.md`” and list manual smoke results.
