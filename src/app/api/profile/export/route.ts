import { NextResponse } from 'next/server';

import { exportMyDataService } from '@/features/profile/service/data-export.service';
import { sessionReader } from '@/shared/lib/session';

export async function GET() {
  try {
    const userId = await sessionReader.currentUserId();
    if (!userId) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

    const { data, status } = await exportMyDataService(userId);
    if (status !== 200) return NextResponse.json(data, { status });
    return NextResponse.json(data, {
      status,
      headers: {
        'Content-Disposition': 'attachment; filename="75-challenge-club-my-data.json"',
        'Cache-Control': 'private, no-store',
      },
    });
  } catch {
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
