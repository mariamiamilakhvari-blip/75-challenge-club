# PRD 03 — Discover & instant team joining

## Goal
Find people **and teams** with similar challenges, whatever Day they're on, and team up with one swipe. No cohorts, no start dates, no requests.

## Deck
One list mixing two card kinds:
- **Person** — published users with **no team**. People in a team are found through their team's card.
- **Team** — teams with space (fewer than 6 members).

Never shown: the viewer, the viewer's own team, full teams (6/6), anything the viewer skipped (people and teams share `User.skipped`), unpublished users.

## Matching (`src/shared/utils/match.ts`)
Similar, not exact. The 5 required challenges are ignored as such (everyone has them); what counts:
- each **optional** challenge either side picked = 1 unit, scored 1 when both have it;
- each **scheduled** challenge both have (workout, social activity, sleep, learning) = 1 unit, scored by weekday overlap (shared days ÷ days either picked).

`score = points ÷ units` (0–1). Team score = average over its members.
- Labels: **Great match** (≥ 75 %, ka "ძალიან გიხდება"), **Good match** (≥ 50 %, ka "კარგად გიხდება"), no label below.
- Shown: every card ≥ 50 %; if fewer than 5 (`MIN_DISCOVER_RESULTS`), topped up with the best of the rest. Best first, ties → newest. Constants in `src/shared/const/discover.const.ts`.
- "What's shared": optional challenges in common, plus scheduled ones with the shared weekdays (for teams: shared by every member). Required daily/monthly ones are not listed.

## Cards
- Person: name, age, city, interests, match label, "You share" list, current Day (orange pill), public journey photos.
- Team: member avatars (initials), "3 of 6 members", match label, "You share" list, each member's name + Day.
- Day = the person's own Day (`displayDay(streakStart, today)`), independent of any team.

## Interaction
- Swipe/drag horizontally (pointer events, Tailwind step classes, no inline style). Buttons below: Skip (X) / Join (Check).
- Left = skip → `User.skipped`.
- Right = join **instantly** (no request, no accept):
  - **Team card** → join that team (leaving the current one, if any).
  - **Person card** → neither in a team: new team of two. One in a team: the other joins it if it has space (else "That team just filled up."). Both in different teams: 409 `BOTH_IN_TEAMS` → "You're both in teams already" (ka "ორივე უკვე გუნდში ხართ").
  - Max 6 per team (409 `TEAM_FULL`). Redirect to `/team`.
- The rest of the team gets a notice on the team board: "{name} joined the team" / "{name} შემოუერთდა გუნდს" (see PRD 04).
- Empty state (unchanged): "No one else found" + **See skipped people** (reset skips) and **Invite a friend** (copy-link sheet with the personal invite link, PRD 13).

## Progress belongs to the user
Joining, leaving or switching teams only changes `User.teamId` and `Team.members`. Day (`streakStart`), check-ins, monthly allowances, bonuses, badges and photos are stored per user and are never touched.

## API
- `GET /api/discover` → `DiscoverCard[]` (`PersonCard | TeamCard`, discriminated by `kind`).
- `POST /api/discover/skip` `{ kind, id }`.
- `POST /api/discover/reset` → clears skips.
- `POST /api/teams/join` `{ kind: 'person' | 'team', id }` → 200 `{ teamId }` / 409 `TEAM_FULL` / 409 `BOTH_IN_TEAMS` / 404 `NOT_FOUND`.
