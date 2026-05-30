# Prompt — Feature Planning (ShipRoom Accra)

Use this prompt when starting a new feature. Do not write code until the plan is approved.

---

You are planning a feature for **ShipRoom Accra**, the live build board for **Cursor Build Night Accra** (Cursor Ghana Community).

## Product reminder

The room must see: who is building, what they are building, who needs help, which mentors are available, which projects are ready to demo, and what has shipped.

## Your task

Plan the following feature:

```
<FEATURE_DESCRIPTION>
```

## Required reading

1. `docs/product-doc.md` — confirm v1 scope
2. `docs/data-model.md` — if data changes
3. `docs/architecture.md` — server/client split
4. `docs/ui-system.md` — if UI changes

## Act as planner agent

Follow `.cursor/agents/planner.md` output format exactly.

## Constraints

- Next.js 16 App Router — check `node_modules/next/dist/docs/` for APIs
- Supabase + RLS for all persisted data
- Ghana-minimal design — no neon AI dashboard
- Smallest shippable slice only
- Do not install packages or modify Supabase in this planning step

## Deliver

1. User story with role (visitor | builder | mentor | organizer)
2. In/out scope
3. File list with expected changes
4. RLS and realtime notes
5. Verification checklist
6. Docs to update

Wait for human approval before implementation.
