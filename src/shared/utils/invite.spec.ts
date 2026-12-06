import { describe, expect, it } from 'vitest';

import { INVITE_CODE_ALPHABET, INVITE_CODE_LENGTH } from '@/shared/const/invite.const';
import { generateInviteCode, inviteUrl } from '@/shared/utils/invite';

describe('invite utils', () => {
  it('makes readable codes of the right length', () => {
    const codes = new Set(Array.from({ length: 200 }, generateInviteCode));
    expect(codes.size).toBe(200);
    for (const code of codes) {
      expect(code).toHaveLength(INVITE_CODE_LENGTH);
      expect([...code].every((ch) => INVITE_CODE_ALPHABET.includes(ch))).toBe(true);
    }
  });

  it('always links to the live site, never localhost', () => {
    const url = inviteUrl('k7m2xq9p');
    expect(url).toBe('https://75-challenge-club.vercel.app/invite/k7m2xq9p');
    expect(url).not.toContain('localhost');
  });
});
