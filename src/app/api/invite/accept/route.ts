import { NextRequest, NextResponse } from 'next/server';

import { startInviteService } from '@/features/team/service/invite.service';
import { InviteCodeSchema } from '@/features/team/validations/invite.validation';
import { INVITE_COOKIE, INVITE_COOKIE_MAX_AGE } from '@/shared/const/invite.const';
import { sessionReader } from '@/shared/lib/session';
import { validateBody } from '@/shared/middleware/validate-body';

// public: a friend who is not signed in yet taps "Join" on /invite/{code}
export async function POST(req: NextRequest) {
  try {
    const validated = await validateBody(req, InviteCodeSchema);
    if (validated instanceof NextResponse) return validated;

    const userId = await sessionReader.currentUserId();
    const { data, status } = await startInviteService(userId, validated.data.code);
    const res = NextResponse.json(data, { status });
    if ('remember' in data && data.remember) {
      res.cookies.set(INVITE_COOKIE, validated.data.code, {
        path: '/',
        maxAge: INVITE_COOKIE_MAX_AGE,
        sameSite: 'lax',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
      });
    }
    return res;
  } catch {
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
