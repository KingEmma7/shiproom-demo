---
name: implementation-loop
description: ShipRoom Accra build loop with concrete file checklist, verify gates, and doc updates.
disable-model-invocation: true
---

# Implementation Loop — ShipRoom Accra

## 1. Slice (required sentence)

> As a **[visitor|builder|mentor|organizer]**, I can **[action]** so the room **[outcome]**.

If DB touched → stop; run `prompts/supabase-schema-v1.md` first.

## 2. Read (2 min)

- `docs/product-doc.md` — in v1 scope?
- `docs/data-model.md` — if data
- `docs/ui-system.md` — if UI

## 3. Implement

| Step | Action |
|------|--------|
| Packages | Only if task lists: `@supabase/supabase-js`, `@supabase/ssr`, `zod` |
| Env | Copy `.env.example` → `.env.local` |
| Code | Match `docs/architecture.md` routes |

**v1 file checklist** (tick as you go):

```
[ ] src/lib/env.ts
[ ] src/lib/board-status.ts
[ ] src/lib/supabase/server.ts + client.ts
[ ] src/app/board/[eventSlug]/page.tsx
[ ] src/components/board/*
[ ] src/app/check-in/[eventSlug]/page.tsx
[ ] src/app/api/health/route.ts
[ ] src/app/globals.css (tokens)
```

## 4. Verify (mandatory)

Run `.cursor/agents/verifier.md` — must be **READY** for merge.

```bash
npm run lint && npm run build
```

## 5. Document

- `docs/repo-memory.md` — status table
- `docs/decision-log.md` — if non-obvious

## 6. Review

Merge to `main` only after `.cursor/skills/pr-review/SKILL.md` on release PRs.

## Escalation

| Need | Use |
|------|-----|
| Schema | `prompts/supabase-schema-v1.md` |
| Deploy | `prompts/deploy-production.md` |
| Bug | `prompts/debug-regression.md` |
