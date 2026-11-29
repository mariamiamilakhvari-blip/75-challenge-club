import { NextRequest, NextResponse } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/journey/service/journey.service', () => ({ uploadJourneyPhotoService: vi.fn() }));
vi.mock('@/shared/lib/session', () => ({ sessionReader: { currentUserId: vi.fn() } }));
vi.mock('@/shared/middleware/validate-body', () => ({ validateBody: vi.fn() }));

import { uploadJourneyPhotoService } from '@/features/journey/service/journey.service';
import { JourneyUploadSchema } from '@/features/journey/validations/journey.validation';
import { sessionReader } from '@/shared/lib/session';
import { validateBody } from '@/shared/middleware/validate-body';

import { POST } from './route';

const call = () => POST(new NextRequest('http://localhost/api/journey/photos', { method: 'POST', body: '{}' }));

describe('POST /api/journey/photos', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns 401 without a session', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce(null);
    expect((await call()).status).toBe(401);
  });

  it('returns 400 for an invalid body', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce('me');
    vi.mocked(validateBody).mockResolvedValueOnce(NextResponse.json({ error: 'VALIDATION_ERROR' }, { status: 400 }));
    expect((await call()).status).toBe(400);
    expect(uploadJourneyPhotoService).not.toHaveBeenCalled();
  });

  it('passes the upload to the service', async () => {
    const body = { kind: 'start', visibility: 'private', photo: 'data:image/jpeg;base64,AA' } as const;
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce('me');
    vi.mocked(validateBody).mockResolvedValueOnce({ data: body } as never);
    vi.mocked(uploadJourneyPhotoService).mockResolvedValueOnce({ data: { error: 'PHOTO_WINDOW_CLOSED' }, status: 409 });
    expect((await call()).status).toBe(409);
    expect(uploadJourneyPhotoService).toHaveBeenCalledWith('me', body);
  });
});

describe('JourneyUploadSchema', () => {
  it('defaults to private and only accepts image data URLs', () => {
    const parsed = JourneyUploadSchema.parse({ kind: 'start', photo: 'data:image/png;base64,AA' });
    expect(parsed.visibility).toBe('private');
    expect(JourneyUploadSchema.safeParse({ kind: 'start', photo: 'data:image/gif;base64,AA' }).success).toBe(false);
    expect(JourneyUploadSchema.safeParse({ kind: 'middle', photo: 'data:image/png;base64,AA' }).success).toBe(false);
  });
});
