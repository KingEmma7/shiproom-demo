# ShipRoom Accra — Repo Memory

## Project

Live build board for **Cursor Build Night Accra** · Cursor Ghana Community.

## Supabase

| Item | Value |
|------|--------|
| Project name | Cursor Ghana Build OS |
| Project ref | `gbcfodjjmzvrfsmfksal` |
| URL | `https://gbcfodjjmzvrfsmfksal.supabase.co` |
| Migrations applied | `shiproom_persistence_v1`, `shiproom_rpc_hardening` |
| Tables | `profiles`, `projects`, `help_requests`, `activity_events` |

## Current state

| Area | Status |
|------|--------|
| Cursor OS | ✅ |
| Mock UI v1 | ✅ `/` — fallback when env missing |
| Supabase schema | ✅ Applied |
| App ↔ Supabase | ✅ `src/lib/shiproom/*`, `src/lib/supabase/*` |
| Auth UI | ✅ `SignInPanel` (email/password) |
| Realtime | ✅ postgres_changes + 20s poll fallback |

## Data mode

- **mock** — no `NEXT_PUBLIC_SUPABASE_URL` + anon key
- **supabase** — env set; reads public; writes need session

## Changelog

| Date | Note |
|------|------|
| 2026-05-30 | Mock UI |
| 2026-05-30 | Supabase persistence v1 applied |
| 2026-05-30 | Supabase client integration + dual-mode store |
