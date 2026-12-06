// Legal basics shared by sign-up validation and the legal pages (texts live in messages/*.json → legal).
// Draft texts: to be reviewed by a lawyer before launch (see docs/prds/14-privacy-terms.md).
export const MIN_AGE = 18;

// shown as "Last updated" on /privacy and /terms (YYYY-MM-DD)
export const LEGAL_UPDATED = '2026-12-07';

// contact addresses: placeholders until the custom domain and its mailboxes exist
export const PRIVACY_EMAIL = 'privacy@[domain]';
export const SUPPORT_EMAIL = 'support@[domain]';

// section order on each page; titles and texts: messages → legal.<doc>.sections.<id>
export const PRIVACY_SECTIONS = ['collect', 'why', 'visibility', 'services', 'cookies', 'retention', 'control', 'rights', 'age', 'law', 'contact'] as const;
export const TERMS_SECTIONS = ['age', 'subscription', 'behavior', 'content', 'health', 'liability', 'changes', 'contact'] as const;

export type LegalDoc = 'privacy' | 'terms';
