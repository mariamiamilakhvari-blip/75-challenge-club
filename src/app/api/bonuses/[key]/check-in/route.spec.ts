import { NextRequest, NextResponse } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/bonus/service/bonus.service', () => ({ checkInBonusService: vi.fn() }));
vi.mock('@/shared/lib/session', () => ({ sessionReader: { currentUserId: vi.fn() } }));
vi.mock('@/shared/middleware/validate-body', () => ({ validateBody: vi.fn() }));

import { checkInBonusService } from '@/features/bonus/service/bonus.service';
import { sessionReader } from '@/shared/lib/session';
import { validateBody } from '@/shared/middleware/validate-body';

import { POST } from './route';

const call = () =>
  POST(new NextRequest('http://localhost/api/bonuses/digital-detox/check-in', { method: 'POST', body: '{}' }), {
    params: Promise.resolve({ key: 'digital-detox' }),
  });

describe('POST /api/bonuses/[key]/check-in', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns 401 without a session', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce(null);
    expect((await call()).status).toBe(401);
  });

  it('returns 400 for an invalid photo or comment', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce('me');
    vi.mocked(validateBody).mockResolvedValueOnce(NextResponse.json({ error: 'VALIDATION_ERROR' }, { status: 400 }));
    expect((await call()).status).toBe(400);
    expect(checkInBonusService).not.toHaveBeenCalled();
  });

  it('passes key and body to the service', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce('me');
    vi.mocked(validateBody).mockResolvedValueOnce({ data: { comment: 'Done' } } as never);
    vi.mocked(checkInBonusService).mockResolvedValueOnce({ data: { error: 'NOT_FOUND' }, status: 404 });
    expect((await call()).status).toBe(404);
    expect(checkInBonusService).toHaveBeenCalledWith('me', 'digital-detox', { comment: 'Done' }, 'ka');
  });
});
