import { NextRequest, NextResponse } from 'next/server';

import { resumeInviteService } from '@/features/team/service/invite.service';
import { sessionReader } from '@/shared/lib/session';
import { forgetInvite, rememberedInvite } from '@/shared/utils/invite-cookies';

// signed in with an existing account: settle the invite remembered from /invite/{code}
export async function POST(req: NextRequest) {
  try {
    const userId = await sessionReader.currentUserId();
    if (!userId) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

    const code = rememberedInvite(req);
    if (!code) {
      const res = NextResponse.json({ next: null, confirmName: null }, { status: 200 });
      forgetInvite(res);
      return res;
    }

    const { data, status } = await resumeInviteService(userId, code);
    if ('error' in data) return NextResponse.json(data, { status });
    const { clear, ...step } = data;
    const res = NextResponse.json(step, { status });
    if (clear) forgetInvite(res);
    return res;
  } catch {
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
