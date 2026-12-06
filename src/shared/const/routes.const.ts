export const AUTH_ROUTES = ['/sign-in', '/sign-up'];

export const PROTECTED_ROUTES = ['/onboarding', '/discover', '/team', '/today', '/profile', '/plans'];

export const HOME_AFTER_LOGIN = '/today';

export const ONBOARDING_ROUTE = '/onboarding';

// public legal pages (linked from footer, auth, plans, profile settings and the photo upload dialog)
export const LEGAL_ROUTES = { privacy: '/privacy', terms: '/terms' } as const;
