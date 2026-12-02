import { NextRequest, NextResponse } from 'next/server';

import { getBonusPhotoService } from '@/features/bonus/service/bonus-photo.service';
import { sessionReader } from '@/shared/lib/session';

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: RouteContext) {
  try {
    const userId = await sessionReader.currentUserId();
    if (!userId) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

    const { id } = await params;
    const { data, status } = await getBonusPhotoService(userId, id);
    if ('error' in data) return NextResponse.json(data, { status });

    return new NextResponse(new Uint8Array(data.data), {
      status: 200,
      headers: {
        'Content-Type': data.contentType,
        'Cache-Control': 'private, max-age=86400',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
