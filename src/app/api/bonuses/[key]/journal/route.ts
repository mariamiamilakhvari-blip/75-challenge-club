import { NextRequest, NextResponse } from 'next/server';

import { saveBonusJournalService } from '@/features/bonus/service/bonus-journal.service';
import { BonusJournalSchema } from '@/features/bonus/validations/bonus.validation';
import { sessionReader } from '@/shared/lib/session';
import { validateBody } from '@/shared/middleware/validate-body';
import { localeFromRequest } from '@/shared/utils/locale';

type RouteContext = { params: Promise<{ key: string }> };

export async function PUT(req: NextRequest, { params }: RouteContext) {
  try {
    const userId = await sessionReader.currentUserId();
    if (!userId) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

    const validated = await validateBody(req, BonusJournalSchema);
    if (validated instanceof NextResponse) return validated;

    const { key } = await params;
    const { data, status } = await saveBonusJournalService(userId, key, validated.data, localeFromRequest(req));
    return NextResponse.json(data, { status });
  } catch {
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
