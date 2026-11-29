import { NextRequest, NextResponse } from 'next/server';

import { uploadJourneyPhotoService } from '@/features/journey/service/journey.service';
import { JourneyUploadSchema } from '@/features/journey/validations/journey.validation';
import { sessionReader } from '@/shared/lib/session';
import { validateBody } from '@/shared/middleware/validate-body';

export async function POST(req: NextRequest) {
  try {
    const userId = await sessionReader.currentUserId();
    if (!userId) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

    const validated = await validateBody(req, JourneyUploadSchema);
    if (validated instanceof NextResponse) return validated;

    const { data, status } = await uploadJourneyPhotoService(userId, validated.data);
    return NextResponse.json(data, { status });
  } catch {
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
