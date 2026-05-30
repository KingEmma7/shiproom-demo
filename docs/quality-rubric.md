# ShipRoom Accra — Quality Rubric

Score each dimension **1–5** before merging to `main`. Used by reviewer agent and human reviewers.

## 1. Product fit (room reality)

| Score | Criteria |
|-------|----------|
| 5 | Directly improves in-room awareness; tested mindset as visitor + builder |
| 3 | Related but partial (e.g. styling only) |
| 1 | Generic dashboard feature not in product doc |

## 2. Security & data

| Score | Criteria |
|-------|----------|
| 5 | RLS complete; event scoped; no leaked keys; threat model considered |
| 3 | RLS present with minor gaps documented |
| 1 | Trusts client-only checks; service role exposed |

## 3. UX & accessibility

| Score | Criteria |
|-------|----------|
| 5 | Glanceable; help visible; keyboard/focus; aria-live on help; mobile OK |
| 3 | Works but cramped or color-only status |
| 1 | Modal-hidden help; illegible on projector |

## 4. Visual discipline

| Score | Criteria |
|-------|----------|
| 5 | Tokens from ui-system; Ghana-minimal; no AI-slop |
| 3 | Minor hex drift |
| 1 | Neon/cyberpunk/gradient dashboard |

## 5. Code clarity

| Score | Criteria |
|-------|----------|
| 5 | Obvious structure; typed; small functions; matches architecture |
| 3 | Acceptable debt with TODO linked to issue |
| 1 | Spaghetti; duplicate status logic |

## 6. Deploy safety

| Score | Criteria |
|-------|----------|
| 5 | Build/lint green; migration reversible; smoke list run |
| 3 | Build green; manual smoke partial |
| 1 | Breaking schema without rollback |

## Merge bar

- No dimension below **3**
- Security never below **4** after auth ships
- **Block** if any 1 in security or product fit for event week

## Quick smoke (repeat every PR)

1. Load `/board/[slug]`
2. Toggle help → visible
3. Mentor availability updates
4. Mark shipped → feed

See `testing-strategy.md` for fuller matrix.
