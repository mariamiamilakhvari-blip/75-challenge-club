import { randomInt } from 'node:crypto';

import { INVITE_CODE_ALPHABET, INVITE_CODE_LENGTH, INVITE_PATH, PUBLIC_APP_URL } from '@/shared/const/invite.const';

/** Random invite code, e.g. "k7m2xq9p" (server only). */
export function generateInviteCode(): string {
  return Array.from({ length: INVITE_CODE_LENGTH }, () => INVITE_CODE_ALPHABET[randomInt(INVITE_CODE_ALPHABET.length)]).join('');
}

/** Full personal invite link on the live site. */
export function inviteUrl(code: string): string {
  return `${PUBLIC_APP_URL}${INVITE_PATH}/${code}`;
}
