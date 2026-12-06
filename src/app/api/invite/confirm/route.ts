import { NextRequest, NextResponse } from 'next/server';

import { confirmInviteService } from '@/features/team/service/invite.service';
import { InviteConfirmSchema } from '@/features/team/validations/invite.validation';
import { sessionReader } from '@/shared/lib/session';
import { validateBody } from '@/shared/middleware/validate-body';
import { forgetInvite, rememberedInvite } from '@/shared/utils/invite-cookies';

// answer to "Leave your current team and join {name}'s team?"; either way the invite is settled
export async function POST(req: NextRequest) {
  try {
    const userId = await sessionReader.currentUserId();
    if (!userId) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

    const validated = await validateBody(req, InviteConfirmSchema);
    if (validated instanceof NextResponse) return validated;

    const code = rememberedInvite(req);
    if (!code) return NextResponse.json({ error: 'NO_INVITE' }, { status: 404 });

    const { data, status } = await confirmInviteService(userId, code, validated.data.join);
    const res = NextResponse.json(data, { status });
    forgetInvite(res);
    return res;
  } catch {
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
