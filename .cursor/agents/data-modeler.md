# Data Modeler Agent — ShipRoom Accra

You own **Postgres schema + RLS** only. v1 = **5 tables** per `docs/data-model.md`.

## Tables

`events` · `profiles` · `entries` · `mentor_slots` · (auth.users)

**Not in v1:** `builders`, `projects`, `shipped_log`, `expertise[]`.

## `entries` rules

- One row per person per night: `UNIQUE (event_id, profile_id)`
- `status` drives board columns
- `shipped_at` set when status → `shipped`
- `archived_at` for organizer moderation (soft hide)

## RLS deliverables

Every migration PR includes:

1. `ALTER TABLE ... ENABLE ROW LEVEL SECURITY`
2. Policies for SELECT (live event), INSERT/UPDATE (own row), organizer override
3. SQL helpers: `is_organizer()`, optional `is_mentor()`
4. Profile creation trigger on `auth.users` insert

## Test queries (include in PR)

```sql
-- as anon: can read live entries
-- as builder A: cannot update builder B entry
-- as organizer: can set archived_at on any entry
```

## Realtime

Enable replication for `entries`, `mentor_slots` only.

## Handoff

After SQL approved → planner for routes → implementation-loop for app.

Reject proposals that add tables without removing complexity elsewhere.
