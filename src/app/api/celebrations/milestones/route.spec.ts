import { NextRequest, NextResponse } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { markMilestoneSeenService } from '@/features/celebration/service/celebration.service';
import { sessionReader } from '@/shared/lib/session';
import { validateBody } from '@/shared/middleware/validate-body';

import { POST } from './route';

vi.mock('@/features/celebration/service/celebration.service', () => ({ markMilestoneSeenService: vi.fn() }));
vi.mock('@/shared/lib/session', () => ({ sessionReader: { currentUserId: vi.fn() } }));
vi.mock('@/shared/middleware/validate-body', () => ({ validateBody: vi.fn() }));

const USER = '507f1f77bcf86cd799439011';

function makeRequest() {
  return new NextRequest('http://localhost/api/celebrations/milestones', {
    method: 'POST',
    body: JSON.stringify({ day: 7 }),
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('POST /api/celebrations/milestones', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns 401 when signed out', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce(null);
    expect((await POST(makeRequest())).status).toBe(401);
  });

  it('returns 400 on invalid body', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce(USER);
    vi.mocked(validateBody).mockResolvedValueOnce(NextResponse.json({ error: 'VALIDATION_ERROR' }, { status: 400 }));
    expect((await POST(makeRequest())).status).toBe(400);
    expect(markMilestoneSeenService).not.toHaveBeenCalled();
  });

  it('marks the milestone as seen', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce(USER);
    vi.mocked(validateBody).mockResolvedValueOnce({ data: { day: 7 } });
    vi.mocked(markMilestoneSeenService).mockResolvedValueOnce({ data: { day: 7 }, status: 200 });
    const res = await POST(makeRequest());
    expect(res.status).toBe(200);
    expect(markMilestoneSeenService).toHaveBeenCalledWith(USER, { day: 7 });
  });

  it('returns 500 when the service throws', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce(USER);
    vi.mocked(validateBody).mockResolvedValueOnce({ data: { day: 7 } });
    vi.mocked(markMilestoneSeenService).mockRejectedValueOnce(new Error('boom'));
    expect((await POST(makeRequest())).status).toBe(500);
  });
});
