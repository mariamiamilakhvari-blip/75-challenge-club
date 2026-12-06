// invite links always point at the live site, never localhost (set NEXT_PUBLIC_APP_URL per environment)
export const PRODUCTION_APP_URL = 'https://75-challenge-club.vercel.app';
export const PUBLIC_APP_URL = (process.env.NEXT_PUBLIC_APP_URL || PRODUCTION_APP_URL).replace(/\/+$/, '');

export const INVITE_PATH = '/invite';

// a friend who opened an invite link: remembered until they finish onboarding
export const INVITE_COOKIE = 'invite_code';
export const INVITE_COOKIE_MAX_AGE = 60 * 60 * 24 * 30;
// readable flag next to the httpOnly code, so the app only asks the server when an invite is waiting
export const INVITE_PENDING_COOKIE = 'invite_pending';

export const INVITE_CODE_LENGTH = 8;
// no 0/o/1/l/i: easy to read back if someone types the link
export const INVITE_CODE_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

// where the friend lands once the invite is settled
export const INVITE_FULL_PARAM = 'invite';
