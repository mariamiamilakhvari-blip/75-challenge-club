# PRD 14 — Privacy Policy, Terms of Use, consent and "My data"

> **Draft texts.** The wording of `/privacy` and `/terms` (`messages/*.json → legal`) is a plain-language draft and must be reviewed by a lawyer before launch. Contact addresses are placeholders (`privacy@[domain]`, `support@[domain]` in `src/shared/const/legal.const.ts`) until the custom domain and its mailboxes exist.

## Pages (public, Georgian + English)
- `/privacy` and `/terms`: `src/app/(public)/{privacy,terms}/page.tsx` → `LegalPageShell` + `LegalDocument` (`src/features/legal/components`). Section order: `PRIVACY_SECTIONS` / `TERMS_SECTIONS` in `legal.const.ts`; each section is `title`, optional `text`, optional `items` in `messages/*.json → legal.<doc>.sections.<id>`.
- "Last updated" = `LEGAL_UPDATED` (bump it whenever the texts change). Age (`MIN_AGE` = 18), trial days and prices come from constants, so the pages never disagree with the app.
- Privacy covers: data collected (name, email, age, city, interests, challenges + schedule, check-ins + comments, plans, bonus notes and journal, optional Before & After photos, team membership, language, consent date, subscription status); why; who sees what (teammates / Discover / photos private by default); services (Google, MongoDB Atlas, Cloudinary, Vercel, Dodo Payments — never card details, OpenRouter — interests only); necessary cookies only (session, language, short-lived invite cookie); retention; download + delete; rights (access, correction, deletion, withdraw consent, complaint); 18+; Law of Georgia on Personal Data Protection + GDPR; contact.
- Terms cover: 18+; 7-day trial then $4.99/month or $39.99/year, cancel via Plans → Manage subscription, payments by Dodo Payments; respectful behaviour and removal of content/accounts; users responsible for their posts; comments visible to teammates, public photos to other users; health disclaimer; limitation of liability; changes; contact.

## Links
`LegalLinks` (`src/shared/components/layout/legal-links.tsx`, "Terms of Use · Privacy Policy"): landing footer (`footer.tsx`, also on the legal pages), sign-in and sign-up (`AuthPageShell`), Plans page, Profile → Settings → My data. The Before & After upload dialog links to `/privacy`. Links inside forms/dialogs open in a new tab.

## Consent
- Sign-up: required checkbox "I agree to the Terms of Use and Privacy Policy" / "ვეთანხმები გამოყენების წესებს და კონფიდენციალურობის პოლიტიკას" (`ConsentCheckbox`). `SignUpSchema.acceptTerms: z.literal(true)`; `registerService` saves `User.termsAcceptedAt`.
- Google sign-ups and accounts created before the checkbox (`termsAcceptedAt` empty → `Profile.needsConsent`): `ConsentPrompt` in the signed-in layout, a dialog that can't be dismissed until the box is ticked. `PUT /api/profile/consent {accepted: true}` → saves the date once (first date kept).

## My data (Profile → Settings)
- "Download my data" / "ჩემი მონაცემების ჩამოტვირთვა": `GET /api/profile/export` → JSON file (`Content-Disposition: attachment`, `Cache-Control: private, no-store`) with the requester's own account, challenge, team id, subscription status, check-ins, plans, own plan replies, bonus records + journal, journey photo metadata with the owner's signed links. Never: password hash, Dodo ids, teammates' names/ids/comments.
- "Delete account" (existing, PRD 09): deletes journey images in Cloudinary + folder, leaves the team, deletes check-ins, plans, bonus records, day proposals, and removes the user's joins/replies on other people's check-ins and plans, their votes, and the team "joined/left" notices with their name.

## Security notes
- Private Before & After photos: Cloudinary `authenticated` assets; signed URLs only handed to the owner (public ones to viewers allowed by visibility). Making a photo private moves it to a new id.
- Every `/api/profile/*`, `/api/journey/*` route reads the user id from the session only; other users' photos answer 404.
- Logs: API routes don't log request bodies, tokens or personal data; errors return codes only.
