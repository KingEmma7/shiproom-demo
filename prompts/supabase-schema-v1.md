# Supabase schema v1 for ShipRoom Accra (final)

Copy this prompt to implement database + RLS only. **No Next.js UI** in this task unless needed for types.

---

Create the **Supabase backend** for **ShipRoom Accra** per `docs/data-model.md`.

## Scope

### Tables (exactly five + auth)

1. `events`
2. `profiles` (FK `auth.users`)
3. `entries` — single board row (person + project + status)
4. `mentor_slots`

**Do not create:** `builders`, `projects`, `shipped_log`.

### Enums

- `user_role`: `builder`, `mentor`, `organizer`
- `board_status`: `building`, `needs_help`, `demo_ready`, `shipped`

### Constraints

- `UNIQUE (event_id, profile_id)` on `entries` and `mentor_slots`
- `entries.profile_id` NOT NULL (v1 — auth required for writes)
- Max lengths enforced in app; optional CHECK in SQL for title/pitch

### RLS

- Anon/authenticated **SELECT** live event entries where `archived_at IS NULL`
- Authenticated **INSERT/UPDATE** own `entries` (`profile_id = auth.uid()`)
- **Organizer** can update/archive any entry in event
- **Mentor** CRUD own `mentor_slots`; read all slots
- `events` INSERT/UPDATE organizer only

Include SQL functions: `is_organizer()`, `auth_profile_id()`.

### Triggers

- `on auth.users created` → insert `profiles` (display_name from metadata or email prefix)
- `on entries updated` → set `updated_at`
- When `status` → `shipped`, set `shipped_at = now()`; when `demo_ready`, set `demo_ready_at`

### Realtime

```sql
ALTER PUBLICATION supabase_realtime ADD TABLE entries;
ALTER PUBLICATION supabase_realtime ADD TABLE mentor_slots;
```

### Seed (`supabase/seed.sql`)

```sql
INSERT INTO events (slug, name, is_live, starts_at)
VALUES ('accra-2026-05', 'Cursor Build Night Accra', true, now())
ON CONFLICT (slug) DO NOTHING;
```

## Deliverables

1. `supabase/migrations/<timestamp>_shiproom_v1.sql` — full up migration
2. `supabase/seed.sql`
3. Confirm `docs/data-model.md` matches (edit if drift)
4. `docs/decision-log.md` entry if you deviate

## Verify (paste results in reply)

```sql
-- 1. anon can SELECT entries for live event
-- 2. builder A cannot UPDATE builder B entry
-- 3. organizer CAN archive any entry
```

Run locally:

```bash
npx supabase db reset   # local only
npx supabase gen types typescript --local > src/lib/database.types.ts
```

## Security

- Document organizer bootstrap: manual `UPDATE profiles SET role = 'organizer' WHERE ...`
- No service role usage in application code
- Run Supabase security advisors; fix ERRORs

## Do not

- Add anonymous check-in policies
- Add extra tables “for later”
- Apply to production remote without stating “requires organizer approval”

When done, say: “Schema ready for `prompts/build-v1.md`” and list tables created.
