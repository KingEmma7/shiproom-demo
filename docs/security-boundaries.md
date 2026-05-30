# ShipRoom Accra — Security Boundaries

## Threat model

Public event board — proportionate controls, no banking-grade scope.

| Threat | Mitigation |
|--------|------------|
| Spam / offensive text | RLS + organizer `archived_at`; max lengths; no HTML |
| Edit someone else’s row | RLS `profile_id = auth.uid()` |
| Data leak across events | Every query filters `event_id`; seed one live slug |
| DB takeover via client | Anon key only in browser; **no service role in app v1** |
| Demo audience vandalism | Optional `BOARD_READ_ONLY=true` env (see below) |

## Keys

| Variable | Client? | Use |
|----------|---------|-----|
| `NEXT_PUBLIC_SUPABASE_URL` | yes | |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | yes | RLS-enforced |
| `SUPABASE_SERVICE_ROLE_KEY` | **no** | Do not add for v1 app code |

## Demo-safe auth (v1)

**Required for writes:** Supabase Auth session (magic link recommended for fast phone sign-in).

| Role | How assigned |
|------|----------------|
| Builder | Default on first sign-in |
| Mentor | Organizer sets `profiles.role = 'mentor'` before event |
| Organizer | Pre-seed 2–3 organizer emails in Supabase; never trust client “isOrganizer” flags |

### Pre-event checklist (organizers)

1. Create Supabase project; enable Email auth (magic link).
2. Insert `events` row; set `is_live = true` only when doors open.
3. Promote mentor/organizer roles in `profiles` (Table Editor or SQL).
4. Test: builder A cannot update builder B’s `entries` row (expect 0 rows / policy error).

### Projector / walkthrough mode

`BOARD_READ_ONLY=true` on Vercel:

- Board renders from DB (SSR + realtime read).
- All mutation UI hidden or disabled; Server Actions return 403.
- Use for sponsor demos without open write access.

### What we do not do in v1

- Anonymous check-in (opens vandalism; complicates RLS)
- Service role in Next.js routes
- Client-side role checks without RLS backup
- Storing emails on `entries` (only `profiles` via auth)

## Auth matrix

| Action | Anonymous | Builder | Mentor | Organizer |
|--------|-----------|---------|--------|-----------|
| View live board | ✓ | ✓ | ✓ | ✓ |
| Check in / edit own entry | ✗ | ✓ | ✓ | ✓ |
| Toggle mentor availability | ✗ | ✗ | ✓ | ✓ |
| Archive entry | ✗ | ✗ | ✗ | ✓ |
| Change `events.is_live` | ✗ | ✗ | ✗ | ✓ (SQL/dashboard v1) |

## RLS rules

- RLS enabled on all tables
- Policies use `auth.uid()` → `profiles.id` → `entries.profile_id`
- Organizer policies: `EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'organizer')`
- No `USING (true)` on INSERT/UPDATE for user content

## Input validation (app layer)

| Field | Max |
|-------|-----|
| display_name | 60 |
| title | 80 |
| pitch | 160 |
| needs_help_note | 200 |

Escape on render; `github_url` / `demo_url` must start with `https://`.

## Incident response (live night)

1. Set `BOARD_READ_ONLY=true` and redeploy **or** `events.is_live = false`
2. Vercel → promote previous deployment
3. Organizer removes row via `archived_at`

## Review grep

```bash
rg -i "service_role|SERVICE_ROLE" src/
```

Must return empty before merge.
