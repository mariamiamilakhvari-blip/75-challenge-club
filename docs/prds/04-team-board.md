# PRD 04 — Team board

## Goal
See what the team does together this week, plan together, and agree on shared days.

## Header
- Each member: avatar (initials) inside a **progress ring** (blue, green when complete), name ("You" for the viewer), their own **Day N** (orange, never affected by team changes) and **today's progress** ("3/5 today", own timezone, monthly allowance counts as done). Scrolls sideways for 5–6 members.
- Tap an avatar → member's day sheet: Day N, today's progress, their shared challenges scheduled today (Done / Not yet + check-in comment) and their public journey photos.

## Team news
- Under the header: the last 14 days of joins and leaves by others (max 5, newest first): "{name} joined the team" / "{name} შემოუერთდა გუნდს" (UserPlus icon), "{name} left the team" / "{name} გავიდა გუნდიდან" (UserMinus icon), with the date. Stored on `Team.events`; the viewer's own events are not shown.

## Leave team
- "Leave team" / "გუნდიდან გასვლა" at the bottom, with a confirm dialog. The user keeps their Day and all progress and can join another team from Discover. The rest of the team sees "{name} left the team"; a team keeps going with one member and is deleted only when nobody is left.

## Board — toggle "Today" (default) | "This week"
- Rows = challenges ALL members share. Title uses the preset title in the viewer's language, with a preset Lucide icon (`CHALLENGE_ICON` ids in `challenge.const.ts`, rendered by `<ChallengeIcon>` in `src/shared/components/ui/challenge-icon.tsx`). Titles wrap to 2 lines, never truncated to one.
- An orange dot marks challenges with a shared-days proposal the viewer hasn't answered.
- Empty intersection: "No shared challenges yet" + each member's own list (no toggle).

### Today
- One card per challenge someone is scheduled for today: emoji + title, "Together: …" line when a proposal exists, a row of mini avatars (**green = done**, grey = not yet), count "1/2" (green when everyone is done), and the newest plan or check-in comment as one line.
- Challenges not scheduled today are listed as chips under "Not today".
- Tap a card/chip → challenge sheet.

### This week (Mon–Sun of the viewer's week)
- Grid with emoji + title and 7 day columns; today's column softly tinted.
- One circle per day: **filled = everyone done**, **half = some done**, empty = nobody yet (fainter for days ahead), no circle = nobody scheduled.
- Tap a circle → sheet listing each scheduled member: Done / Not yet / Missed / Scheduled + their check-in comment (monthly exception comments are hidden).
- Minimal legend: Everyone done · Some done · Not yet.

### Challenge sheet
- Today: who is scheduled and who is done (with comments), shared-days planning (scheduled presets), then plans & comments with "I'm in".

## Plans (posted from the board, not only at check-in)
Only Work out, Social activity and Read have plans and comments (`allowsNotes()`); other challenges show who's done but no plan form or notes. Older plans/notes on them stay stored and are filtered out of `/api/teams/me`.

| Challenge | Question | Fields (* required) | "I'm in" |
|---|---|---|---|
| Social activity | Where are you planning to go? | place*, day/time, note | yes |
| Work out 45 min | Where and what are you training? | place*, workout type*, day/time, note | yes |
| Read 10 pages | What are you reading? | book title*, author, note | no |

- Config: `PLAN_PROMPTS` in `src/shared/const/plan.const.ts` (fields only); questions, labels and placeholders in `messages/*.json` → `team.planPrompts`. Server keeps only the prompt's fields (`normalizePlanDetails`).
- Teammates reply (≤140 chars) and tap "I'm in" on joinable plans; authors can delete their plan.
- "Plans & comments" section: plans from the last 7 days + check-in comments from the last 2 days, grouped by challenge in board order. Group title opens the challenge sheet.

## Shared days
- Scheduled presets only (Work out, Social activity, Sleep before 12 AM, Learn a new skill), and only when every member has the challenge.
- Any member proposes days; must match the day-count rule (`normalizeDays`) → else 400 `INVALID_DAYS`.
- One open proposal per team + challenge; a new one replaces the old. The proposer is auto-accepted.
- Accept → member's personal days for that challenge become the shared days (streak is synced first so past days are judged under the old schedule). Decline → recorded, schedule unchanged. Members can change their answer.

## API
- `GET /api/teams/me` → `TeamBoard` (members with day/todayDone/todayTotal, news, grid rows with cells + proposal, weekDates, comments, plans) or 404 `NO_TEAM`.
- `POST /api/teams/plans` `{challengeKey, place?, when?, activity?, book?, author?, note?}` → 201 · 400 `MISSING_FIELDS` / `NOT_YOUR_CHALLENGE` / `NOT_PLANNABLE` (challenge without plans).
- `DELETE /api/teams/plans/:id` (author only).
- `POST /api/teams/plans/:id/replies` `{text}`.
- `POST /api/teams/plans/:id/join` toggles "I'm in" (not own, joinable only).
- `POST /api/teams/proposals` `{challengeKey, days}` → 400 `NOT_SCHEDULED` / `NOT_SHARED` / `INVALID_DAYS`.
- `POST /api/teams/proposals/:id/respond` `{accept}`.
- `POST /api/checkins/:id/join` toggles "I'm in" on a check-in comment.
- `POST /api/teams/leave`.
