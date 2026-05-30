# ShipRoom Accra — Product Document

## One-liner

**ShipRoom Accra** is the live build board for **Cursor Build Night Accra** — so everyone in the room knows who is building, what they are shipping, who needs help, and what is ready to demo.

## Event context

**Cursor Build Night Accra** is organized by the **Cursor Ghana Community**. Developers, designers, founders, and AI builders gather to ship real products with Cursor and AI tools in real time. ShipRoom is the **shared situational awareness** layer for the venue — not a replacement for Cursor, GitHub, or slide decks.

## Problem

In a busy build night:

- New attendees cannot quickly see what is happening
- Mentors do not know who needs help without walking the room
- Organizers lose track of demo order and shipped wins
- Builders’ work stays invisible until someone asks

## Solution

A single **board** (web, projector-friendly) updated in near real time:

| Signal | Audience benefit |
|--------|------------------|
| Who is building | Orientation, networking |
| What they are building | Discovery, collaboration |
| Needs help | Mentor routing |
| Mentor available | Builders know whom to approach |
| Demo ready | Organizer demo block |
| Shipped | Celebrate outcomes; social proof for the community |

## Target users

### Visitor / attendee

- **Goals:** Understand room energy; find interesting projects; know when demos run
- **Needs:** Read-only board, clear sections, no account required (v1 default)

### Builder

- **Goals:** Register presence; show project; request help; signal demo readiness; mark shipped
- **Needs:** Fast check-in (&lt;30s), mobile-friendly, status toggles

### Mentor

- **Goals:** See help queue; show availability; optionally claim or acknowledge help (v1.1+)
- **Needs:** Mentor strip always visible; help items prominent

### Organizer

- **Goals:** Run the night; moderate board; control demo flow; archive bad entries
- **Needs:** Organizer role, pin/reorder demo (v1.1+), event on/off switch

## v1 scope (MVP for Build Night)

**In:**

- Single active event (`Cursor Build Night Accra`)
- Builder check-in: display name, project title, one-line description
- Status: Building | Needs help | Demo ready | Shipped
- Mentor availability list (name + available toggle)
- Public read board; authenticated write for builders/mentors
- Realtime updates for status changes
- Shipped feed (timestamp + project title)

**Out (defer):**

- Multi-event admin UI
- Direct messaging
- Leaderboards / points
- AI-generated summaries of projects
- Video embeds / live streams
- Ticketing or RSVP

## User stories (v1)

1. As a **visitor**, I open the board URL and see who is building without signing in.
2. As a **builder**, I check in and set my project so others can find me.
3. As a **builder**, I toggle **needs help** and mentors see it on the board.
4. As a **mentor**, I mark myself **available** so builders know whom to ask.
5. As a **builder**, I mark **demo ready** when the organizer calls for demos.
6. As a **builder**, I mark **shipped** when I deploy or complete the night’s goal.
7. As an **organizer**, I can remove spam entries and see all demo-ready projects.

## Success metrics (event night)

- Time to first check-in &lt; 2 minutes after doors
- Help requests visible to mentors in &lt; 5 seconds (realtime)
- &gt;80% of active builders on the board by mid-event
- Organizer runs demo block from board without spreadsheet

## Non-goals

- Portfolio hosting long-term
- Company recruiting CRM
- Generic hackathon “idea voting”

## Copy tone

Professional, warm, concise. Example labels: “Building”, “Needs help”, “Demo ready”, “Shipped tonight”. Avoid hype: “crushing it”, “10x”, “AI-powered revolution”.

## References

- Architecture: `architecture.md`
- Schema: `data-model.md`
- UI: `ui-system.md`
