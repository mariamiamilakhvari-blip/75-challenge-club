# PRD 11 — Celebrations

## Goal
Short, never-blocking moments of joy on the Today screen. Very short texts, Lucide icons only (no emojis), brand colors only.

## 1. Single check-off
- The checkbox pops (~300 ms, `.animate-check-pop`) and turns green. Only when it turns done on screen — items already done on page load don't pop.
- The progress ring in the day counter (`TodayRing`: today's done / scheduled) fills smoothly and turns green when everything is done.
- Light haptic on phones: `navigator.vibrate(10)` where supported (`vibrate()` in `src/shared/utils/celebration.ts`).
- Checkbox pop, green state and haptic are basic feedback: they stay when Celebrations is Off.

## 2. All of today's challenges done
- Fires only on the check-off that turns "not all done" into "all done" (`completesDay(items, key)`), never on page load.
- Confetti burst (~1 s) in brand colors (`CONFETTI_COLORS`: Monarch Orange #D05B00 and its shades #B85000 / #A94A00, plus Veil Blue #93A4B7). `canvas-confetti` is loaded with a dynamic import (`confettiLauncher` in `src/shared/lib/confetti.ts`).
- Toast-like card above the tab bar: "Day {n} complete" / "{n}-ე დღე დასრულდა" + one random line (`pickCompleteLine()`, keys in `COMPLETE_LINE_KEYS`). Closes after 3 s or on tap. Not a modal: no overlay, no focus trap (`role="status"`).
- Team board: "{name}: Day {n} complete" for every member with `todayTotal > 0 && todayDone >= todayTotal` (`completedToday()`), derived from the existing board data — no extra writes. The viewer shows as "You".

## 3. Milestones (Day 7, 21, 30, 50, 75)
- When the user completes all of a milestone day's challenges and hasn't seen that milestone in the current attempt, a full-screen milestone replaces the small card (confetti still plays).
- Labels: 7 "One week strong", 21 "21 days – it's a habit", 30 "30 days strong", 50 "Almost at the finish", 75 "You did it" (Georgian in `messages/ka.json → celebration.milestones`).
- Badge: circle + Lucide `Flame` (Trophy on Day 75, success green) + "Day N" + label.
- Buttons: Share and Continue (Esc also closes). Share draws a 1080×1920 story PNG on a canvas (`storyImage` in `src/shared/lib/story-image.ts`: badge, label, "Day N", brand, site link from `NEXT_PUBLIC_APP_URL` or `window.location.origin`) and shares it with `navigator.share({ files })`, else downloads the PNG.
- Seen once per attempt, stored server-side so it holds across devices: `users.milestonesSeen: [{ attempt, day }]`, attempt id = `streakStart`. A streak reset starts a new attempt, so milestones show again.

## Settings
- Profile → Settings: "Celebrations: On / Off" (`users.celebrations`, default on; missing on old profiles = on).
- Off: no confetti, no day-complete card, no milestone screens.

## Reduced motion
- `prefers-reduced-motion`: no confetti, no pop/toast/rise animations, the ring jumps instead of animating. Messages still show.

## API
- `GET /api/today` adds `celebrations: { enabled, milestonesSeen }` (milestone days seen in the current attempt).
- `PUT /api/profile/celebrations` `{ enabled: boolean }` → `{ enabled }`; 401 signed out, 404 user gone.
- `POST /api/celebrations/milestones` `{ day }` (must be a milestone day) → `{ day }`; 403 `NOT_PUBLISHED` before the challenge starts. Uses `$addToSet`, so repeats are harmless.
