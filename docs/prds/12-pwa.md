# PRD 12 — Installable app (PWA)

## Manifest & icons
- `src/app/manifest.ts` → `/manifest.webmanifest`: name "75 Challenge Club", short name "75 Club", `start_url` `/today`, `display` standalone, `orientation` portrait, theme `#3A6DAF`, background `#FFFFFF`.
- Icons in `public/icons`: 192, 512, maskable 512 (content inside the 80% safe zone) and `apple-touch-icon.png` (180). Paths in `src/shared/const/pwa.const.ts`.
- Root layout metadata: `appleWebApp` (capable, title "75 Club", status bar default), apple-touch icon, and an explicit `apple-mobile-web-app-capable` for older iOS. White page background on launch (manifest background + `bg-background` on `<body>`).

## Service worker
- Served by `src/app/sw.js/route.ts` (no-store, `Service-Worker-Allowed: /`), built by `serviceWorkerScript()` in `src/shared/utils/pwa.ts`. Registered in production only (`ServiceWorkerRegister`, `updateViaCache: 'none'`).
- Rules (`fetchStrategy`, tested): `/_next/static/*`, `/icons/*`, `/favicon.ico`, `/offline` → cache-first. Page navigations → network, with `/offline` as fallback; pages are never cached. Everything else, all non-GET requests, `/api/*` (auth, payments, private photos), `/sign-in`, `/sign-up` and other origins (Google, Dodo, Cloudinary) → network only, never cached.
- Updates: the cache name carries the deployment version (`VERCEL_GIT_COMMIT_SHA`). A new deployment installs a new worker that skips waiting, deletes old caches and claims open tabs; the page reloads once. The app also checks for an update whenever it comes back to the foreground.
- Offline page `/offline`: "No internet connection" / "ინტერნეტთან კავშირი არ არის" + Try again (precached at install, in the language of the visit that installed it).

## Install prompt (signed-in screens only, `InstallPrompt` in `AppShell`)
- Android / Chrome: `beforeinstallprompt` → small card "Install the app" with Install / Not now.
- iPhone Safari: "Tap Share, then Add to Home Screen" hint.
- Hidden when already installed (standalone) and for 14 days after "Not now" (`localStorage`).

## Not yet: push notifications
Need VAPID keys (`npx web-push generate-vapid-keys`) → `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (mailto:), a `PushSubscription` collection + subscribe/unsubscribe API, a sender (`web-push`) triggered by Vercel Schedules (e.g. evening reminder), a `push` + `notificationclick` handler in the service worker, and a Profile toggle. iPhone: only for the installed app, iOS 16.4+.
