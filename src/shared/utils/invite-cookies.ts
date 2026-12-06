import { NextRequest, NextResponse } from 'next/server';

import { InviteCodeSchema } from '@/features/team/validations/invite.validation';
import { INVITE_COOKIE, INVITE_COOKIE_MAX_AGE, INVITE_PENDING_COOKIE } from '@/shared/const/invite.const';

const BASE = { path: '/', maxAge: INVITE_COOKIE_MAX_AGE, sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production' };

/** Remembers an invite until it is settled: the code (httpOnly) + a readable "pending" flag. */
export function rememberInvite(res: NextResponse, code: string): void {
  res.cookies.set(INVITE_COOKIE, code, { ...BASE, httpOnly: true });
  res.cookies.set(INVITE_PENDING_COOKIE, '1', BASE);
}

export function forgetInvite(res: NextResponse): void {
  res.cookies.delete(INVITE_COOKIE);
  res.cookies.delete(INVITE_PENDING_COOKIE);
}

/** The remembered invite code, or null when missing or malformed. */
export function rememberedInvite(req: NextRequest): string | null {
  const parsed = InviteCodeSchema.safeParse({ code: req.cookies.get(INVITE_COOKIE)?.value ?? '' });
  return parsed.success ? parsed.data.code : null;
}
