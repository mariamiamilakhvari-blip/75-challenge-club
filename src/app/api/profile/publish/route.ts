import { NextRequest, NextResponse } from 'next/server';

import { publishWithInviteService } from '@/features/team/service/invite.service';
import { INVITE_COOKIE } from '@/shared/const/invite.const';
import { sessionReader } from '@/shared/lib/session';
import { forgetInvite, rememberedInvite } from '@/shared/utils/invite-cookies';

export async function POST(req: NextRequest) {
  try {
    const userId = await sessionReader.currentUserId();
    if (!userId) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

    // invite remembered from /invite/{code}; settled once the friend finishes onboarding
    const { data, status } = await publishWithInviteService(userId, rememberedInvite(req));
    const res = NextResponse.json(data, { status });
    if (status === 200 && req.cookies.has(INVITE_COOKIE)) forgetInvite(res);
    return res;
  } catch {
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
