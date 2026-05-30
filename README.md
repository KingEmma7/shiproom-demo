# ShipRoom Accra

Live build board for **Cursor Build Night Accra** (Cursor Ghana Community). See who is building, who needs help, and what is ready to demo.

Stack: Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Supabase, Vercel.

## Quick start (local demo, no Supabase)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Without Supabase env vars, the app runs in **local demo** mode: mock data in the browser, all actions work without sign-in.

## Supabase mode (live board)

1. Copy env template:

   ```bash
   cp .env.example .env.local
   ```

2. In [Supabase Dashboard](https://supabase.com/dashboard) → your project → **Settings → API**, set:

   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (publishable **anon** key only — never the service role)

3. Apply migrations (if not already on the project):

   ```bash
   npx supabase link --project-ref YOUR_PROJECT_REF
   npx supabase db push
   ```

4. Restart the dev server. The hero badge shows **Live · Supabase**.

### Auth (email + password)

Email confirmation should be **off** in Supabase for the live demo.

The sidebar **Auth** card supports:

- **Sign up** — full name, email, password, role (`builder`, `mentor`, `organizer`)
- **Sign in** / **Sign out**
- Signed-in users see **name** and **role** in the card

| Role | Capabilities |
|------|----------------|
| Anonymous | View board (public read) |
| Builder | Create/edit own projects |
| Mentor | Claim help requests; toggle own availability |
| Organizer | Manage all projects and help requests |

Role is stored in `profiles.role` via the `handle_new_user` trigger on signup. RLS enforces permissions server-side.

See `docs/auth-testing-checklist.md` for manual tests.

### Reads vs writes

| Mode | Reads | Writes |
|------|--------|--------|
| No env vars | Mock data | In-browser mock |
| Env + anon key | Supabase (public RLS) | Requires sign-in |
| Signed in | Realtime refresh | Role-based (see table above) |

### Demo accounts (seeded database)

If your project was seeded for the event, you can sign in with emails like `*@shiproom-accra.demo`. Passwords are distributed at the event — do not commit them to the repo.

You can also create fresh accounts via **Sign up** in the app.

## Scripts

```bash
npm run dev      # development
npm run build    # production build
npm run lint     # ESLint
```

## Project docs

- `docs/product-doc.md` — product intent
- `docs/architecture.md` — app structure
- `docs/data-model.md` — Supabase schema & RLS
- `docs/security-boundaries.md` — keys and trust boundaries
- `docs/auth-testing-checklist.md` — auth manual test plan

## Deploy

Deploy on [Vercel](https://vercel.com). Set the same `NEXT_PUBLIC_SUPABASE_*` variables in the project settings. Do not add `SUPABASE_SERVICE_ROLE_KEY` to client-exposed env for this app.
