import { NextRequest, NextResponse } from 'next/server';

import { publishWithInviteService } from '@/features/team/service/invite.service';
import { InviteCodeSchema } from '@/features/team/validations/invite.validation';
import { INVITE_COOKIE } from '@/shared/const/invite.const';
import { sessionReader } from '@/shared/lib/session';

export async function POST(req: NextRequest) {
  try {
    const userId = await sessionReader.currentUserId();
    if (!userId) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

    // invite remembered from /invite/{code}; settled once the friend finishes onboarding
    const remembered = InviteCodeSchema.safeParse({ code: req.cookies.get(INVITE_COOKIE)?.value ?? '' });
    const { data, status } = await publishWithInviteService(userId, remembered.success ? remembered.data.code : null);
    const res = NextResponse.json(data, { status });
    if (status === 200 && req.cookies.has(INVITE_COOKIE)) res.cookies.delete(INVITE_COOKIE);
    return res;
  } catch {
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
