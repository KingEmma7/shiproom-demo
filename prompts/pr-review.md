# Prompt — PR Review (ShipRoom Accra)

Use before merging a pull request to `main`.

---

Review this PR for **ShipRoom Accra** — the live build board for Cursor Build Night Accra.

## PR context

```
<PR_TITLE>
<PR_DESCRIPTION>
<DIFF_OR_FILES>
```

## Review as staff engineer

Load:

- `.cursor/agents/reviewer.md`
- `.cursor/skills/pr-review/SKILL.md`
- `docs/quality-rubric.md`

## ShipRoom lenses

1. **Room UX** — Is help visible? Demo flow clear? Shipped feed correct?
2. **Security** — RLS, event scoping, no leaked keys
3. **Aesthetic** — Ghana-minimal tokens; flag neon/cyberpunk
4. **Deploy** — Safe for Build Night? Migration rollback?

## Score rubric (1–5)

- Product fit
- Security
- UX / a11y
- Visual discipline
- Code clarity
- Deploy safety

## Verdict

One of: **Approve** | **Request changes** | **Block**

Include file-specific comments with severity: Blocker | Should fix | Nit.

Do not approve if:

- RLS missing on new tables
- `SUPABASE_SERVICE_ROLE` in `src/` client code
- Destructive migration without rollback during event week
