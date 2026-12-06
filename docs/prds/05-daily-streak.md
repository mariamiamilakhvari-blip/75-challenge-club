# PRD 05 — Daily view, streak, comments

## Goal
Check off today's challenges, see teammates' progress.

## Today screen
- Big counter: "Day N of 75" + progress bar, plus a ring with today's done / scheduled count.
- Celebrations (checkbox pop, haptic, confetti, "Day N complete" card, milestone screens): see PRD 11.
- List of MY challenges scheduled today (by weekday in my tz). Each row: checkbox. Tapping checks it off immediately (pop animation) for water, no-junk, doomscroll, meditate, sleep, skill and no-alcohol — no popup, no note. Only Work out 45 min, Social activity and Read 10 pages (`NOTE_CHALLENGE_KEYS`, `allowsNotes()`) open the optional note sheet (≤140 chars; placeholders: workout "Pilates at FitHub 18:00", social where/when, read the book title). Older notes on other challenges stay in the DB but are never returned. Uncheck allowed same day (deletes check-in).
- Teammates strip: each member "Nino 3/5" with mini progress bar (their scheduled-today count vs done today in their tz).
- If nothing scheduled today: "Rest day" (PartyPopper icon).
- Each row carries a small muted kind tag: "Daily", "Scheduled" or "Monthly allowance".
- Monthly rows (no-junk, no-alcohol): normal check-off = one tap (no sheet); secondary action "Use monthly cheat" / "Use monthly drink" logs an exception check-in (no comment sheet). Status line: "Cheat available this month" or "Cheat used this month — another one resets your counter". When the allowance is already used, a confirm dialog warns: "This is your 2nd exception this month. It counts as a miss and your counter will restart at Day 1 tomorrow." Exception check-ins render done with a small "cheat"/"drink" badge.

## Monthly allowance
- Monthly challenges are scheduled every day. Per challenge, `MONTHLY_EXCEPTIONS_ALLOWED` (1) exception per calendar month (user tz) counts as done.
- A further exception in the same month is still stored but counts as a miss → streak restarts at Day 1 at the next evaluation (`buildDoneByDate`).
- Teammate strip counts use the same rule: each teammate's month-to-date check-ins go through `buildDoneByDate`, so an over-allowance exception today is not counted as done.

## Streak rules
- `streakStart` set at publish. Day N = days between streakStart and today (inclusive) in user tz.
- On every read of profile/today (lazy evaluation): for each date d from `lastEvaluated+1` to yesterday: if any challenge scheduled on weekday(d) lacks a counting check-in for d (see Monthly allowance) → `streakStart = d+1`. Then `lastEvaluated = yesterday`.
- Reset never removes from team.
- Day 75 complete → show "Challenge complete" banner (Trophy icon) (counter caps display at 75).
- Pure function `evaluateStreak(...)` in `features/checkin/utils` style location → `src/shared/utils/streak.ts` with unit tests.

## API
- `GET /api/today` → `{ day, date, items:[{key,title,kind,done,exception,checkInId,comment,exceptionsUsed?,exceptionsAllowed?}], teammates:[{id,name,done,total}], celebrations:{enabled,milestonesSeen} }` (`exceptionsUsed`/`exceptionsAllowed` only on monthly items; `title` is the stored title; the client shows presets by key in the current language, see PRD 10).
- `POST /api/checkins` `{ challengeKey, comment?, exception? }` → creates for today (user tz); `comment` is dropped for challenges without notes; 400 `NOT_SCHEDULED_TODAY` if not scheduled today; 400 `NOT_MONTHLY` if `exception` is set on a non-monthly challenge. Exceptions over the allowance are accepted (they break the streak).
- `DELETE /api/checkins/:id` (own, today only).
