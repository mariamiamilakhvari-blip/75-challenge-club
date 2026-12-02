# PRD 08 — Bonus challenges (surprises)

## Goal
Every 15 days of the current attempt a secret bonus unlocks. Nothing about it is visible before then.

## List (`src/shared/const/bonus.const.ts`, server-only: day, emoji, kind, window and feature flags; texts in `messages/*.json` → `bonuses.<key>`, translated on the server — PRD 10)
Each bonus has a title, description, **Make it enjoyable** tip (`enjoy`), **Grow** step (`grow`) and a private **reflection question** (`question`); optional `tip` and `safety`.

| Day | Key | Bonus | Window | Extras |
|---|---|---|---|---|
| 15 | `digital-detox` | 24-hour digital detox (essential calls allowed) | 48 h | private "letter to me on Day 75" |
| 30 | `family-dinner` | Dinner with family | 48 h | — |
| 45 | `early-riser` | Wake up at 5:00 AM for 7 days — 7-morning tracker + tip "Go to bed by 22:00…" | 7 days, one check-off per day | minutes log for the first-hour goal, 7-morning total |
| 60 | `neuro-board` | Neuro board session (replaces "3 hours of deep work") | 48 h | minutes log, team-session plan, always-visible safety note |
| 75 | `nature-day` | A day in nature | 48 h | shows the Day 15 letter, private next-75-days goal |

Flags per bonus: `hasTip`, `hasSafety`, `logsMinutes`, `teamPlan`, `journalFields` (`letter` / `goal`), `showsLetter`. Edit the list there; the file imports `server-only`, so `next build` fails if any client code imports it. Client-safe limits live in `bonus-limits.const.ts`.

Completed `deep-work` bonuses from before the change no longer show a badge (the key left the list).

## Secrecy
- An attempt is identified by `streakStart`. A bonus is unlocked when today ≥ `streakStart + day − 1`.
- Locked bonuses are never sent to the client: not in `/api/today`, `/api/teams/me`, profile or badges, and not in the JS bundle.
- Today shows only "🎁 Next surprise in N days" (no name) when no bonus is open.
- Check-in on a locked, closed or unknown bonus → 404 `NOT_FOUND` (indistinguishable).
- A restart (new `streakStart`) hides everything not reached in the new attempt. Earned badges are kept.

## Rules
- 48-hour bonuses: open on the unlock day and the next day (user timezone).
- 5 AM bonus: 7 consecutive days; check off today only. Completed at 7/7. A skipped morning ends it (missed).
- Missing a bonus never touches the day counter.
- Done with an optional comment (≤140) and photo. The photo is resized in the browser (max 1280 px JPEG) and stored in MongoDB (`BonusPhoto`), max 2.5 MB.
- Bonus check-ins are behind the same paywall as daily check-ins (402).

## Reflections & journal (private)
- Once a bonus is completed its card shows the reflection question with an optional answer (≤500), plus the letter (≤1000, Day 15) or goal (≤300, Day 75). Saved on the bonus row (`reflection`, `letter`, `goal`); editable after the window closes; never sent to teammates.
- Day 75 summary ("Challenge complete" card): **My journal** = Day 15 letter, every reflection answer and the next-75-days goal of the current attempt (`TodayBonus.journal`, only from Day 75).
- Sharing the finish: a dialog with unticked options "My Day 1 and Day 75 photos" and "My journal". Nothing private is shared unless ticked.

## Minutes log
- `early-riser` and `neuro-board`: log today's minutes (1–240) while the bonus is open and not missed; a new value replaces today's. The card shows each day and the total ("N minutes in 7 mornings" once the 5 AM bonus is complete).

## Team session plan
- `neuro-board` (`teamPlan`): "Plan a team session" on the team board's bonus section → a joinable plan stored as `bonus:neuro-board` (place*, day/time, note). Only allowed while the bonus is open for the poster. Teammates who haven't reached the bonus don't receive these plans. The plan key prefix keeps bonus names out of the client bundle.

## Team badge
- When every current member (≥2) has completed a bonus (any attempt), the team gets a shared badge, shown on the team board under "Team badges".

## UI
- Today: highlighted card at the top while open: description, safety note (if any), Make it enjoyable / Grow / tip, tracker, minutes log, Day 15 letter (Day 75), "Plan a team session" link (neuro board). The first view per attempt on a device plays a "Bonus challenge unlocked!" pop reveal (`localStorage`, reduced-motion safe). After completion it shows "Bonus complete — badge earned!" and the reflection form until the window closes.
- Team board: team badges; open bonuses of the viewer only. Each member shows Done / Not yet / Missed / n/7 with comment + photo; members who haven't reached it show "Not unlocked yet" with no details.
- Profile (streak card) and the Day 75 "Challenge complete" card: one badge per completed bonus.

## API
- `POST /api/bonuses/:key/check-in` `{comment?, photo?: data:image/(jpeg|png|webp);base64,…}` → updated bonus · 404 / 409 `ALREADY_DONE` / 409 `BONUS_MISSED` / 413 `PHOTO_TOO_LARGE` / 402.
- `GET /api/bonuses/photos/:id` → image, only for the owner and their teammates (others 404), `Cache-Control: private`.
- `PUT /api/bonuses/:key/journal` `{reflection?, letter?, goal?}` → updated bonus · 404 (unknown / not unlocked) / 409 `NOT_COMPLETED` / 402.
- `PUT /api/bonuses/:key/minutes` `{minutes}` → updated bonus · 404 (closed or no minutes log) / 409 `BONUS_MISSED` / 402.
- `GET /api/bonuses/badges` → completed bonus badges.
- `GET /api/today` → `bonus: { attemptId, open[], nextInDays, badges[], journal | null }`.
- `GET /api/teams/me` → `bonuses[]`, `teamBadges[]`.
