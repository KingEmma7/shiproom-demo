# ShipRoom Accra — Data Model (v1)

**Five tables.** No separate shipped log, no builder/project split — one row per person on the board.

Keep this doc in sync with `supabase/migrations/`.

## Enums

### `user_role` (`profiles.role`)

`builder` | `mentor` | `organizer`

- **Visitors** are unauthenticated readers — not stored as a role.
- New signups default to `builder`. Organizers promote mentors/organizers in Supabase.

### `board_status` (`entries.status`)

`building` | `needs_help` | `demo_ready` | `shipped`

Column on the board = filter by `status`. Shipped feed = `WHERE status = 'shipped' ORDER BY shipped_at DESC`.

## Tables

### `events`

| Column | Type | Notes |
|--------|------|-------|
| `id` | uuid PK | `gen_random_uuid()` |
| `slug` | text UNIQUE | `accra-2026-05` — env `NEXT_PUBLIC_EVENT_SLUG` must match |
| `name` | text | “Cursor Build Night Accra” |
| `is_live` | boolean | Public read/write gate for board |
| `starts_at` | timestamptz | |
| `ends_at` | timestamptz nullable | |
| `created_at` | timestamptz | default now() |

### `profiles`

| Column | Type | Notes |
|--------|------|-------|
| `id` | uuid PK | FK `auth.users.id` ON DELETE CASCADE |
| `display_name` | text | Synced from check-in if empty |
| `role` | user_role | default `builder` |
| `created_at` | timestamptz | |

Trigger: on `auth.users` insert → create `profiles` row (migration).

### `entries` (the board row)

One check-in = one row. Identity + project + status together.

| Column | Type | Notes |
|--------|------|-------|
| `id` | uuid PK | |
| `event_id` | uuid FK → events | required |
| `profile_id` | uuid FK → profiles | required for v1 writes |
| `display_name` | text | Denormalized for board speed; max 60 |
| `title` | text | Project name; max 80 |
| `pitch` | text | One line; max 160 |
| `status` | board_status | default `building` |
| `needs_help_note` | text nullable | max 200 |
| `github_url` | text nullable | https GitHub repo or profile |
| `demo_url` | text nullable | https only |
| `demo_ready_at` | timestamptz nullable | set when → `demo_ready` |
| `shipped_at` | timestamptz nullable | set when → `shipped` |
| `archived_at` | timestamptz nullable | organizer hide from board |
| `updated_at` | timestamptz | trigger on update |

**Unique:** `(event_id, profile_id)` — one board row per person per night.

### `mentor_slots`

| Column | Type | Notes |
|--------|------|-------|
| `id` | uuid PK | |
| `event_id` | uuid FK | |
| `profile_id` | uuid FK → profiles | role must be `mentor` or `organizer` |
| `display_name` | text | denormalized |
| `is_available` | boolean | default false |
| `updated_at` | timestamptz | |

**Unique:** `(event_id, profile_id)`

Defer `expertise[]` to v1.1.

## Indexes

```sql
CREATE INDEX entries_event_status_idx ON entries (event_id, status) WHERE archived_at IS NULL;
CREATE INDEX entries_shipped_idx ON entries (event_id, shipped_at DESC) WHERE status = 'shipped';
CREATE INDEX mentor_slots_event_avail_idx ON mentor_slots (event_id, is_available);
```

## RLS (implement in migration)

| Table | SELECT | INSERT | UPDATE | DELETE |
|-------|--------|--------|--------|--------|
| `events` | `is_live = true` | organizer | organizer | — |
| `profiles` | own row + public `display_name`,`role` for mentors | own (trigger) | own | — |
| `entries` | live event, not archived | auth builder, own `profile_id` | own row or organizer | — |
| `mentor_slots` | live event | mentor/organizer own | own or organizer | — |

Helper SQL function recommended:

```sql
-- is_organizer(), is_mentor(), user_profile_id() in migration
```

**v1: no anon INSERT** on `entries` — demo-safe writes require sign-in.

## Realtime (one channel)

Subscribe to postgres changes on `entries` and `mentor_slots` filtered by `event_id=eq.<uuid>`.

Do not create separate help/board channels unless measured need.

**Fallback:** client refetch every 20s if subscription errors (venue WiFi).

## Seed (required for dev + demo)

```sql
INSERT INTO events (slug, name, is_live, starts_at)
VALUES ('accra-2026-05', 'Cursor Build Night Accra', true, now());
```

## TypeScript (`src/lib/board-status.ts`)

```ts
export const BOARD_STATUS = {
  building: { label: "Building", column: "building" },
  needs_help: { label: "Needs help", column: "help" },
  demo_ready: { label: "Demo ready", column: "demo" },
  shipped: { label: "Shipped", column: "shipped" },
} as const;
```

## Explicitly not in v1

- `shipped_log` table
- `builders` + `projects` split
- Guest/anonymous check-in
- Multi-event admin UI
