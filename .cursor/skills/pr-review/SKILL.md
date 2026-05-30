---
name: pr-review
description: ShipRoom Accra PR review — product fit, RLS, UX, and deploy risk for Build Night board changes. Use before merging PRs.
disable-model-invocation: true
---

# PR Review — ShipRoom Accra

## When to use

- Before merging to `main`
- When user asks for review
- After implementation-loop verify step

Also invoke `.cursor/agents/reviewer.md` for structured persona review.

## Review lens

### Product (ShipRoom-specific)

- [ ] Change serves in-room board goals (who/what/help/mentors/demo/shipped)
- [ ] Copy fits live event (concise, not marketing fluff)
- [ ] No scope creep (social features, analytics bloat)

### Data & security

- [ ] Migration paired with `docs/data-model.md` update
- [ ] RLS policies for new/changed tables
- [ ] No service role in client bundle
- [ ] PII minimized

### Frontend

- [ ] Uses design tokens from `docs/ui-system.md`
- [ ] Accessible status indicators (not color-only)
- [ ] Server/client split justified
- [ ] Realtime not over-subscribed

### Quality

- [ ] `npm run build` / `npm run lint` evidence in PR or run locally
- [ ] No `any` without comment
- [ ] Error states for failed check-in / update

### Deploy risk

- [ ] Safe for event night? If schema change, migration rollback noted
- [ ] Env var changes documented in `docs/deployment.md`

## Severity

| Level | Meaning |
|-------|---------|
| **Block** | Security, RLS hole, broken board for all users |
| **Request changes** | Wrong UX for room, missing empty state, enum drift |
| **Nit** | Naming, optional refactor — don’t block merge night-of |

## Output template

```markdown
## Summary
<1–2 sentences>

## Blockers
- ...

## Should fix
- ...

## Nits
- ...

## ShipRoom checklist
- [ ] Board glanceable
- [ ] Help visible
- [ ] Ghana-minimal aesthetic preserved
```

Use `prompts/pr-review.md` for full prompt text to paste into agent sessions.
