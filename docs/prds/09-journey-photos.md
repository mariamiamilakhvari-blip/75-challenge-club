# PRD 09 — Before & After photos (journey)

## Goal
Optional Day 1 and Day 75 photos per attempt. Private by default; the owner decides what becomes public.

## When
| Photo | Today prompt | Can be added / replaced |
|---|---|---|
| Start (`start`) | Day 1: "Take a starting photo?" — **Take / upload photo** · **Skip** | Days 1–3 of the attempt (Profile → My journey after skipping) |
| Finish (`finish`) | From Day 75: "Take your finish photo?" — same buttons | From Day 75 |

- Skip is remembered per attempt on the device (`localStorage` `journey-skipped:<attempt>:<kind>`).
- The file picker (`accept=image/jpeg,image/png,image/webp`, no `capture`) lets phones choose camera or gallery.
- Restart (new `streakStart`) → old photos stay in "Earlier attempts"; Day 1 offers a new start photo.
- The Today prompt is hidden when Cloudinary isn't configured.

## Visibility
- Upload dialog: preview + "Private – only me" (Lock icon, pre-selected) / "Public – visible on my profile" (Globe icon), each with its explanation (`journey.visibility.*` in `messages/*.json`), and the line "Only you can see private photos." / "პირად ფოტოებს მხოლოდ შენ ხედავ." with a link to `/privacy` (new tab). These are the only photos in the app (bonus challenges have no photos).
- Choosing Public (at upload or later) asks: "Everyone who views your profile will see this photo. Continue?"
- Every photo shows a "Private" (Lock) / "Public" (Globe) badge. Owners can switch either way, replace (inside the window) or delete at any time. Nothing becomes public automatically.
- Others see only public photos: Discover card and Team header (avatar with a camera badge → sheet).

## Day 75 card
- If both photos exist: Day 1 vs Day 75 side by side (owner's own Today card, private included).
- "Share my finish" → if photos exist, asks "Include your photos?" (mentions private ones). Uses the Web Share API with image files; falls back to copying text.

## Storage & security
- Cloudinary folder `75-challenge-club/journey/{userId}`, random public id per image. MongoDB `JourneyPhoto` stores only `secureUrl`, `publicId`, `visibility` (+ owner, attempt, kind).
- Uploads are server-side and signed with `CLOUDINARY_URL` (`src/shared/lib/cloudinary.ts`); the secret never reaches the browser.
- Images are `authenticated` assets: viewable only through signed URLs (`f_auto,q_auto`) that the API hands out after checking visibility. Private photos are only returned to their owner.
- Making a photo private moves it to a new public id (with CDN invalidation), so links seen while it was public stop working.
- Browser converts and resizes every photo to max 1280 px JPEG before upload (preview shows the converted image). iPhone: Safari hands over JPEG (or decodes HEIC itself); a browser that cannot read HEIC shows a clear "can't open HEIC" message instead of failing. Any other failure: "Couldn't upload the photo. Check your connection and try again." Server checks the real file type (magic bytes: JPEG/PNG/WEBP) and max 3 MB after resizing (Vercel caps request bodies at 4.5 MB).
- Deleting a photo deletes the image in Cloudinary. Deleting the account deletes all journey images + the folder (and refuses if Cloudinary is unavailable, so nothing is orphaned).

## Account deletion (Profile → Delete account)
- `DELETE /api/profile/me`: journey images, team membership (leaves the team), check-ins, plans, bonus records, then the user.
- 409 `ACTIVE_SUBSCRIPTION` while a Dodo subscription is active/trialing — cancel in the portal first.

## API
- `GET /api/journey` → `{ day, current: {attemptStart, start, finish}, canAdd: {start, finish}, history[] }` (owner view).
- `POST /api/journey/photos` `{kind, visibility = 'private', photo: data URL}` → 201 new / 200 replaced · 400 `INVALID_IMAGE` · 409 `PHOTO_WINDOW_CLOSED` · 413 `PHOTO_TOO_LARGE` · 503 `PHOTOS_NOT_CONFIGURED` · 403 `NOT_PUBLISHED`.
- `PATCH /api/journey/photos/:id` `{visibility}` · `DELETE /api/journey/photos/:id` — owner only (others 404).
- `GET /api/today` → `journey: { attemptId, prompt, start, finish }`.
- `GET /api/discover`, `GET /api/teams/me` → `journey[]` per person: public photos only.

## Env
`CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name>`
