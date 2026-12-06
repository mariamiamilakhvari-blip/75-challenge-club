# PRD 00 — 75 Challenge Club: Overview

## Problem
People quit 75-day challenges alone. Small accountability teams with shared habits and shared schedules keep each other going.

## Product
Mobile-first web app (Next.js 16, MongoDB, NextAuth credentials). Max width ~`max-w-md`, bottom tab nav.

## Core flow
1. Sign up (email, password, name, age, city, interests) → PRD 01
2. Pick challenges + weekdays, publish profile → PRD 02
3. Discover: swipe profile cards sorted by overlap → PRD 03
4. Team board: shared challenges × weekdays → PRD 04
5. Daily view: check off, streak counter, comments, "I'm in" → PRD 05
6. AI challenge suggestions during onboarding → PRD 06
7. Georgian (default) and English UI → PRD 10
8. Privacy Policy, Terms of Use, consent and "My data" → PRD 14

## Decisions (locked)
- Auth: email + password, plus Google OAuth. Google users missing age/city/interests get an "About you" step at onboarding start.
- AI: OpenRouter (`OPENROUTER_MODEL`, default `openrouter/free`) used ONLY for challenge suggestions in onboarding (PRD 06). No other AI features.
- DB: MongoDB Atlas via `MONGO_URI`.
- Teams: user in max ONE team at a time; team max 6 members; join instantly from Discover (no requests); can leave or switch. Progress (Day, check-ins, allowances, bonuses, badges, photos) belongs to the user and never changes with the team.
- Design: white background + Blue #3A6DAF (main: buttons, nav, toggles, links, member rings), Orange #E57D37 as the playful accent (challenge icons in light orange circles, Day counter, flame, gift, bonus cards, badges, milestones, confetti), Green #4E9A5B for completion only; errors in dark orange with an alert icon (no red). Tokens in `src/app/globals.css`, hex in `src/shared/const/theme.const.ts`. Plus Jakarta Sans (+ Noto Sans Georgian for Georgian text).
- Languages: Georgian (default) and English, chosen per user and saved on the profile (PRD 10).
- Timezone: stored per user (browser `Intl` tz at signup); "today" and "midnight" evaluated in user tz.

## Routes
| Route | Group | Purpose |
|---|---|---|
| `/` | public | Landing |
| `/sign-up`, `/sign-in` | public | Auth |
| `/onboarding` | protected | Challenge picker + publish |
| `/discover` | protected | Swipe deck |
| `/team` | protected | Team board |
| `/today` | protected | Daily check-in |
| `/profile` | protected | Own profile, edit, sign out |

## Data model
- `User` — auth + profile: name, email, passwordHash, age, city, interests[], timezone, language ('' | ka | en), challenges[{key, title, days[0-6]}] (preset keys only), published, teamId, streakStart (YYYY-MM-DD), lastEvaluated (YYYY-MM-DD), skipped[userId].
- `Team` — members[userId] (≤6), events[{kind: joined|left, userId, name, at}] (newest 20), createdAt. Deleted only when its last member leaves.
- `CheckIn` — userId, teamId?, date (YYYY-MM-DD), challengeKey, comment?, joiners[userId]. Unique (userId, date, challengeKey).

Weekday index: 0=Mon … 6=Sun.

## Non-goals
Chat, push notifications, photos upload, multiple teams, admin panel.
