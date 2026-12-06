# PRD 13 — Invite a friend

## Goal
A user brings a friend straight into their team with a personal link. Copy-link only: no share buttons, no system share menu.

## Invite sheet
"Invite a friend" on **Discover** (empty state) and **Team** (no-team state, and under the team news while the team has space) opens a bottom sheet:
- Title: "Invite a friend to your team" / "მოიწვიე მეგობარი შენს გუნდში".
- 3 numbered steps (orange number circles): Copy the link · Send it to your friend in any app – WhatsApp, Messenger, Viber, Instagram · When your friend signs up, they join your team automatically.
- The personal link in a box + one big "Copy link" / "ბმულის კოპირება" button.
- After copying: the button turns green "Copied" / "დაკოპირდა" and a note appears: "Link copied! Now paste it in a message to your friend." Clipboard API, falling back to a hidden selected textarea (older iOS); if both fail: "Press and hold the link to copy it."

## Personal link
- `User.inviteCode` — 8 chars from `INVITE_CODE_ALPHABET` (no 0/o/1/l/i), unique (sparse index), created the first time the sheet opens and never changed.
- URL = `NEXT_PUBLIC_APP_URL` + `/invite/{code}` (`src/shared/utils/invite.ts`). Falls back to `https://75-challenge-club.vercel.app`, so the live site never shows localhost.

## Friend's flow
1. `/invite/{code}` (public): "{name} invited you to their team" / "{name} გიწვევს თავის გუნდში", the team's member avatars + "3 of 6 members" (or "You'll start a new team together"), and **Join** / **შეერთება**. A full team shows a note but Join still works. Unknown code → "This invite link doesn't work" + Sign up.
2. Join → `POST /api/invite/accept { code }` (also "I already have an account – Sign in" / "უკვე მაქვს ანგარიში — შესვლა" under it):
   - not signed in → httpOnly cookie `invite_code` + readable flag `invite_pending` (30 days) → `/sign-up` (email or Google), or `/sign-in` for an existing account;
   - signed in, not published → cookies → `/onboarding`;
   - published → settled immediately (see below).
3. **New account**: onboarding publish (`POST /api/profile/publish`) reads the cookie, settles the invite, clears the cookies and returns `next`.
4. **Existing account**: after signing in, `<PendingInvite>` in the signed-in layout sees `invite_pending` and calls `POST /api/invite/resume` — the friend joins the inviter's team directly and lands on `/team`.
5. Settling:
   - inviter's team has space → friend joins → `/team`; team gets "{name} joined the team";
   - team full (6/6) → `/discover?invite=full` → "The team is full – find another team in Discover";
   - inviter has no team → a new team with both;
   - friend already in **another** team → dialog "Leave your current team and join {name}'s team?" / "დატოვებ შენს გუნდს და შეუერთდები {name}-ის გუნდს?" ("Leave and join" / "Stay in my team", `POST /api/invite/confirm { join }`). Either answer settles the invite. (At onboarding publish there is no question: finishing onboarding is the answer.)
   - own link or stale code → ignored, publishing never fails because of it.
   - Day, check-ins, allowances, bonuses, badges and photos always stay with the user (PRD 03).

## API
- `GET /api/invite` → `{ code, url }`.
- `POST /api/invite/accept` `{ code }` → `{ remember, next, confirmName }` / 404 `INVALID_INVITE`.
- `POST /api/invite/resume` → `{ next, confirmName }` (signed in; reads the cookie).
- `POST /api/invite/confirm` `{ join }` → `{ next, confirmName }` / 404 `NO_INVITE`.
- `POST /api/profile/publish` → profile + `{ invite: 'joined' | 'full' | 'own' | null, next }`.
