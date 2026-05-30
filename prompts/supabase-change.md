# Prompt — Supabase Change (ShipRoom Accra)

> **v1 initial schema:** use `prompts/supabase-schema-v1.md` instead.  
> Use this file only for **follow-up** migrations after v1 exists.

Use for any schema, RLS, auth, or Realtime change.

---

You are making a Supabase change for **ShipRoom Accra**.

## Change request

```
<DESCRIPTION_OF_CHANGE>
```

## Mandatory workflow

1. Read `docs/data-model.md` and `docs/security-boundaries.md`
2. Load `.cursor/skills/supabase-integration/SKILL.md`
3. Invoke **data-modeler** thinking (`.cursor/agents/data-modeler.md`)

## Deliverables (same PR)

1. **SQL migration** in `supabase/migrations/` (when folder exists)
2. **Updated** `docs/data-model.md`
3. **RLS policies** for every new/changed table
4. **Rollback notes** in PR description
5. **TypeScript enum sync** plan (`src/lib/board-status.ts`)

## RLS checklist

- [ ] `event_id` on all rows
- [ ] Public SELECT only for `is_live` events
- [ ] Builders update own chain: profile → builder → project
- [ ] Mentors: `mentor_slots` only
- [ ] Organizers: explicit role policy

## Realtime

State which channels fire on this change. Avoid broadcasting sensitive columns.

## Testing

Run integration cases from `docs/testing-strategy.md` when local Supabase available.

## Do not

- Apply to production remote without organizer acknowledgment during live event
- Disable RLS
- Add service role to browser code

## Output format

```markdown
## Schema diff summary
...

## Migration file
<path>

## Policy summary
| Table | Policy |

## Risk
...

## Verification SQL
-- sample queries
```

Wait for approval before `supabase db push` to production.
