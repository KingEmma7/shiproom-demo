# Prompt — Debug Regression (ShipRoom Accra)

Use when something broke on the live board or in preview.

---

You are debugging a regression in **ShipRoom Accra**.

## Report

```
<SYMPTOM>
<WHEN_IT_STARTED>
<ROLE_AFFECTED>
```

## Systematic steps

1. **Classify**
   - UI only / data not saving / RLS deny / realtime stale / auth / deploy env

2. **Reproduce**
   - Event slug: `accra-2026-05` (or actual)
   - Role: visitor | builder | mentor | organizer
   - Browser + second device if realtime

3. **Evidence**
   - Run `npm run build` locally on current branch
   - Browser console + Network tab (Supabase 401/403/406)
   - Supabase logs for policy violations
   - Compare preview vs production env var names (not values in chat)

4. **Common fixes** (see `.cursor/rules/debugging.mdc`)
   - RLS: missing `event_id` match
   - Realtime: wrong channel or filter
   - Enum drift between TS and DB
   - Stale SSR cache — hard refresh vs revalidate

5. **Fix**
   - Smallest patch
   - No RLS disable
   - No service role in client

6. **Verify**
   - Use `.cursor/agents/verifier.md` checklist
   - Document in `docs/repo-memory.md` if novel

## Event-night severity

State P0/P1/P2 and whether rollback is safer than forward fix.

## Output

```markdown
## Root cause
...

## Fix
...

## Proof
<command output or screenshot description>

## Prevention
- ...
```
