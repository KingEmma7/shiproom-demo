# ShipRoom Accra — UI System

Professional minimal board for **Cursor Build Night Accra**. Warm Ghana-inspired restraint.

## Banned aesthetics (reject in review)

Do **not** ship any of the following:

| Banned | Why |
|--------|-----|
| Neon green/purple on black | “AI hacker” trope |
| Full-bleed purple→blue gradients | Generic SaaS / cyberpunk |
| Glassmorphism cards (`backdrop-blur` stacks) | Hard to read on projector |
| Grid + scanline overlays | Cyberpunk |
| “Powered by AI” hero banners | Not a product landing page |
| Robot/sparkle emoji mascots | Gimmick |
| `shadow-2xl` + `ring` on every card | Visual noise |
| Dark mode with glowing accents | Neon by another name |
| Tailwind `from-violet-500 to-fuchsia-500` | Loud gradient |

**Allowed:** warm paper background, charcoal type, muted gold/green/red accents, 1px borders.

## Tokens (`src/app/globals.css`)

```css
:root {
  --surface: #f7f5f0;
  --surface-raised: #ffffff;
  --ink: #1c1c1a;
  --ink-muted: #5c5c56;
  --border: #e8e4dc;
  --gold: #b8954a;
  --gold-soft: #ebe4d4;
  --green: #4a7c59;
  --green-soft: #e8f0ea;
  --red: #a84848;
  --red-soft: #f5e8e8;
}
```

Use tokens only — no raw `#a855f7` in components.

## Projector checklist

- Body text ≥ 16px; card titles ≥ 18px
- Contrast ratio ≥ 4.5:1 for `--ink` on `--surface`
- “Needs help” shows **text label**, not red dot alone
- Board readable at 1080p from 3m distance (test once on real projector)

## Layout

```
┌──────────────────────────────────────────────────┐
│ ShipRoom · Cursor Build Night Accra    Updated │
│ Mentors: ● Ada  ○ Kofi  ● Ama                  │
├────────────┬────────────┬────────────┬───────────┤
│ Building   │ Needs help │ Demo ready │ Shipped   │
└────────────┴────────────┴────────────┴───────────┘
```

Mobile: **Needs help** section above fold.

## Components

| Component | Responsibility |
|-----------|----------------|
| `BoardShell` | Title, event name, last updated |
| `MentorStrip` | Names + green dot if available |
| `BoardColumn` | Header + `EntryCard` list |
| `EntryCard` | name, title, pitch, status badge, optional GitHub link |
| `CheckInForm` | Large inputs; 44px tap targets |

## Status visuals

| status | Treatment |
|--------|-----------|
| `building` | default border |
| `needs_help` | 3px left `--red` + badge text |
| `demo_ready` | 2px top `--gold` |
| `shipped` | `--gold-soft` background + check + time |

## Copy

- “Needs help” not “SOS” or “Stuck!!!”
- “Shipped tonight” not “Deployed to prod 🚀”

## Motion

`transition: border-color 180ms, transform 180ms` — no confetti libraries.
