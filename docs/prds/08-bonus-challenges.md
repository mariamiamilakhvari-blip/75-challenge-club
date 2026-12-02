# PRD 08 — Bonus challenges (surprises)

## Goal
Every 15 days of the current attempt a secret bonus unlocks. Nothing about it is visible before then.

## List (`src/shared/const/bonus.const.ts`, server-only; texts in `messages/*.json` → `bonuses.<key>`, translated on the server — PRD 10)
| Day | Key | Bonus | Window |
|---|---|---|---|
| 15 | `digital-detox` | 24-hour digital detox (essential calls allowed) | 48 h |
| 30 | `family-dinner` | Dinner with family or relatives | 48 h |
| 45 | `early-riser` | Wake up at 5:00 AM for 7 days in a row — 7-morning tracker + tip "Go to bed by 22:00…" | 7 days, one check-off per day |
| 60 | `deep-work` | 3 hours of deep work (no phone, no social media) | 48 h |
| 75 | `nature-day` | Spend one full day in nature | 48 h |

Edit the list there; the file imports `server-only`, so `next build` fails if any client code imports it. Client-safe limits live in `bonus-limits.const.ts`.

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

## UI
- Today: highlighted card at the top while open. The first view per attempt on a device plays a "Bonus challenge unlocked!" pop reveal (`localStorage`, reduced-motion safe). After completion it shows "Bonus complete — badge earned!" until the window closes.
- Team board: open bonuses of the viewer only. Each member shows Done / Not yet / Missed / n/7 with comment + photo; members who haven't reached it show "Not unlocked yet" with no details.
- Profile (streak card) and the Day 75 "Challenge complete" card: one badge per completed bonus.

## API
- `POST /api/bonuses/:key/check-in` `{comment?, photo?: data:image/(jpeg|png|webp);base64,…}` → updated bonus · 404 / 409 `ALREADY_DONE` / 409 `BONUS_MISSED` / 413 `PHOTO_TOO_LARGE` / 402.
- `GET /api/bonuses/photos/:id` → image, only for the owner and their teammates (others 404), `Cache-Control: private`.
- `GET /api/bonuses/badges` → completed bonus badges.
- `GET /api/today` → `bonus: { attemptId, open[], nextInDays, badges[] }`.
- `GET /api/teams/me` → `bonuses[]`.
