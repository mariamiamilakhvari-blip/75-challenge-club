import { NextRequest, NextResponse } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { saveCelebrationsService } from '@/features/profile/service/celebrations.service';
import { sessionReader } from '@/shared/lib/session';
import { validateBody } from '@/shared/middleware/validate-body';

import { PUT } from './route';

vi.mock('@/features/profile/service/celebrations.service', () => ({ saveCelebrationsService: vi.fn() }));
vi.mock('@/shared/lib/session', () => ({ sessionReader: { currentUserId: vi.fn() } }));
vi.mock('@/shared/middleware/validate-body', () => ({ validateBody: vi.fn() }));

const USER = '507f1f77bcf86cd799439011';

function makeRequest() {
  return new NextRequest('http://localhost/api/profile/celebrations', {
    method: 'PUT',
    body: JSON.stringify({ enabled: false }),
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('PUT /api/profile/celebrations', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns 401 when signed out', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce(null);
    expect((await PUT(makeRequest())).status).toBe(401);
    expect(saveCelebrationsService).not.toHaveBeenCalled();
  });

  it('returns 400 on invalid body', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce(USER);
    vi.mocked(validateBody).mockResolvedValueOnce(NextResponse.json({ error: 'VALIDATION_ERROR' }, { status: 400 }));
    expect((await PUT(makeRequest())).status).toBe(400);
  });

  it('saves the setting', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce(USER);
    vi.mocked(validateBody).mockResolvedValueOnce({ data: { enabled: false } });
    vi.mocked(saveCelebrationsService).mockResolvedValueOnce({ data: { enabled: false }, status: 200 });
    const res = await PUT(makeRequest());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ enabled: false });
    expect(saveCelebrationsService).toHaveBeenCalledWith(USER, { enabled: false });
  });

  it('returns 500 when the service throws', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce(USER);
    vi.mocked(validateBody).mockResolvedValueOnce({ data: { enabled: true } });
    vi.mocked(saveCelebrationsService).mockRejectedValueOnce(new Error('boom'));
    expect((await PUT(makeRequest())).status).toBe(500);
  });
});
