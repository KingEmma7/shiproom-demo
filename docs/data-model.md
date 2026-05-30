# ShipRoom Accra — Data Model

**Applied** to Supabase project **Cursor Ghana Build OS** (`gbcfodjjmzvrfsmfksal`).

Migrations:
- `supabase/migrations/20260530180000_shiproom_persistence_v1.sql`
- `supabase/migrations/20260530180100_shiproom_rpc_hardening.sql`

## Tables

### `profiles`

| Column | Type | Notes |
|--------|------|-------|
| `id` | uuid PK | FK `auth.users.id` |
| `full_name` | text | From signup metadata |
| `role` | `user_role` | `visitor` \| `builder` \| `mentor` \| `organizer` |
| `mentor_is_available` | boolean | Mentor strip |
| `created_at` | timestamptz | |

**Signup roles (live demo UI):** `builder`, `mentor`, `organizer` via `auth.signUp` metadata.  
**Trigger:** `handle_new_user` maps metadata → `profiles.role` (migration `demo_organizer_signup`).  
**Production hardening:** remove `organizer` from signup and assign organizers in SQL only.

### `projects`

| Column | Type |
|--------|------|
| `id` | uuid PK |
| `owner_profile_id` | uuid → profiles |
| `team_name` | text |
| `project_name` | text |
| `description` | text |
| `track` | text (default `General`) |
| `stage` | `project_stage` |
| `help_needed` | boolean |
| `help_summary` | text nullable |
| `demo_ready` | boolean |
| `shipped` | boolean |
| `created_at` / `updated_at` | timestamptz |

**Stages:** `idea`, `building`, `needs_help`, `polishing`, `demo_ready`, `shipped`

### `help_requests`

| Column | Type |
|--------|------|
| `id` | uuid PK |
| `project_id` | uuid → projects |
| `title` | text |
| `description` | text |
| `status` | `open` \| `claimed` \| `resolved` |
| `claimed_by` | uuid → profiles nullable |
| `created_at` / `updated_at` | timestamptz |

### `activity_events`

Append-only feed: `message`, `project_id`, `actor_profile_id`, `event_type`, `created_at`.

## RLS summary

| Table | Public read | Writes |
|-------|-------------|--------|
| profiles | ✓ | Own row; organizer manages roles |
| projects | ✓ | Owner insert/update; organizer all |
| help_requests | ✓ | Owner insert; mentor claim open; organizer all |
| activity_events | ✓ | Authenticated insert (actor = self) |

**Visitor** accounts cannot create projects.

## Realtime

`profiles`, `projects`, `help_requests`, `activity_events`

## First organizer (run in SQL Editor)

After you sign up once in the app:

```sql
UPDATE public.profiles
SET role = 'organizer'
WHERE id = '<your-auth-user-uuid>';
```

## App env

```
NEXT_PUBLIC_SUPABASE_URL=https://gbcfodjjmzvrfsmfksal.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<from Dashboard → Settings → API>
```

## Signup metadata

```json
{ "full_name": "Ada Mensah", "role": "builder" }
```

## App field mapping

| UI (`src/lib/types`) | Database |
|----------------------|----------|
| `Project.title` | `projects.project_name` |
| `Project.pitch` | `projects.description` |
| `Project.builderName` | `profiles.full_name` (owner join) |
| `Project.githubUrl` | Mock/local only — no column in v1 schema |
| `HelpRequest` rows | `help_requests` table (not derived from `projects` alone) |
