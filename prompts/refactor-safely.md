# Prompt — Refactor Safely (ShipRoom Accra)

Use when restructuring code **without** changing board behavior during or near Build Night.

---

You are refactoring **ShipRoom Accra**. Behavior visible in the build night room must remain identical unless explicitly listed as a behavior change.

## Refactor target

```
<WHAT_TO_REFACTOR>
```

## Rules

1. **No drive-by features** — refactor only.
2. **Preserve** board column semantics, status enums, and RLS assumptions.
3. **Read** `docs/architecture.md` — stay within agreed folder layout.
4. **Diff discipline** — move code in commits that keep `npm run build` green between steps if possible.
5. **Do not** change `docs/data-model.md` or SQL unless migration is the stated goal.

## Process

1. List current behavior (bullet points) — what the room sees today
2. List files affected
3. Propose target structure
4. Execute in small steps:
   - extract pure functions first
   - move components second
   - rename last (update all imports)
5. Run `npm run lint` and `npm run build`
6. Run manual smoke M1–M4 from `docs/testing-strategy.md` if board code touched

## Forbidden during event week

- Renaming `board_status` enum values
- Splitting tables without migration plan
- Introducing new dependencies for “cleaner” code

## Output

```markdown
## Behavior preserved
- ...

## Changes made
| File | Change |

## Verification
- [ ] build
- [ ] lint
- [ ] smoke (if applicable)
```

If behavior intentionally changes, stop and use `prompts/feature-planning.md` instead.
