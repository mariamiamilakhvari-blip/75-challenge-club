import { NextRequest, NextResponse } from 'next/server';

import { markMilestoneSeenService } from '@/features/celebration/service/celebration.service';
import { MilestoneSeenSchema } from '@/features/celebration/validations/celebration.validation';
import { sessionReader } from '@/shared/lib/session';
import { validateBody } from '@/shared/middleware/validate-body';

export async function POST(req: NextRequest) {
  try {
    const userId = await sessionReader.currentUserId();
    if (!userId) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

    const validated = await validateBody(req, MilestoneSeenSchema);
    if (validated instanceof NextResponse) return validated;

    const { data, status } = await markMilestoneSeenService(userId, validated.data);
    return NextResponse.json(data, { status });
  } catch {
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
