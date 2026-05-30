# ShipRoom Accra — Auth testing checklist

Use with Supabase env vars set and **email confirmation disabled** in the Supabase dashboard.

## Setup

- [ ] `.env.local` has `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [ ] Migration `demo_organizer_signup` applied (organizer selectable at signup)
- [ ] `npm run dev` — hero shows **Live · Supabase**

## Anonymous visitor

- [ ] Board loads (projects, help, activity, mentors)
- [ ] No edit controls on others’ project cards
- [ ] Auth card shows Sign in / Sign up tabs
- [ ] Add project form disabled with sign-in hint

## Sign up

- [ ] **Builder** — full name, email, password, role Builder → account created
- [ ] Profile shows correct **name** and **Builder** role in auth card
- [ ] Can add a project and edit only own project

## Sign in / sign out

- [ ] Existing seeded user can sign in
- [ ] Sign out clears name/role and disables writes

## Mentor

- [ ] Sign up (or use seeded mentor) with role **Mentor**
- [ ] Can claim open help request on help board
- [ ] Can toggle **own** mentor availability in strip
- [ ] Cannot edit another builder’s project (RLS + UI)

## Organizer

- [ ] Sign up with role **Organizer** (stored in `profiles.role`)
- [ ] Can edit **any** project (stage, help, demo ready, shipped)
- [ ] Can claim help requests
- [ ] Can toggle any mentor availability in strip

## RLS spot checks

- [ ] Builder A cannot update Builder B’s project (second browser or API)
- [ ] Visitor role (if created) cannot insert projects

## Regression

- [ ] `npm run lint` and `npm run build` pass
- [ ] `rg -i service_role src/` returns nothing
