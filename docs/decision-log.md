# ShipRoom Accra — Decision Log

---

## 2026-05-30 — Cursor OS before application code

**Status:** accepted  
**Decision:** Scaffold OS before app/Supabase packages.  
**Consequences:** Docs and rules guide all implementation.

---

## 2026-05-30 — Single `entries` table (not builders + projects)

**Status:** accepted (supersedes split-table decision)  
**Context:** Six tables and `shipped_log` were heavy for a one-night board.  
**Decision:** One `entries` row per person per event (name + project + status).  
**Consequences:** Simpler RLS, queries, and UI; unique `(event_id, profile_id)`.

---

## 2026-05-30 — No `shipped_log` table

**Status:** accepted  
**Decision:** Shipped feed = `entries WHERE status = 'shipped' ORDER BY shipped_at`.  
**Consequences:** No duplicate write paths.

---

## 2026-05-30 — Auth required for writes (v1)

**Status:** accepted  
**Decision:** No anonymous check-in; magic link + RLS on `profile_id`.  
**Consequences:** Demo-safe; `BOARD_READ_ONLY` for projector-only mode.

---

## 2026-05-30 — Ghana-minimal visual system

**Status:** accepted  
**Decision:** Banned list in `ui-system.md`; tokens only.  
**Consequences:** Reviewer/verifier block neon/cyberpunk.

---

## 2026-05-30 — One Realtime filter per event

**Status:** accepted  
**Decision:** Single `event_id` filter; 20s polling fallback.  
**Consequences:** Less channel complexity than three named channels.

---

## Proposed

### Auth provider

**Options:** Magic link | Google OAuth  
**Recommendation:** Magic link primary (phones in room)

### Preview vs prod Supabase

**Options:** Same project | Supabase branching  
**Recommendation:** Same project for v1 unless team already branches

---

## 2026-05-30 — Mock-data UI before Supabase

**Status:** accepted

**Context:** Validate board UX and six-stage flow in the room before backend.

**Decision:** Mock state in `shiproom-store.tsx`; single page at `/` with all sections.

**Consequences:** Refresh clears data; Supabase phase must map `entries.status` to extended stage enum or app-level mapping.
