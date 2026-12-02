import { NextRequest, NextResponse } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/bonus/service/bonus-journal.service', () => ({ logBonusMinutesService: vi.fn() }));
vi.mock('@/shared/lib/session', () => ({ sessionReader: { currentUserId: vi.fn() } }));
vi.mock('@/shared/middleware/validate-body', () => ({ validateBody: vi.fn() }));

import { logBonusMinutesService } from '@/features/bonus/service/bonus-journal.service';
import { sessionReader } from '@/shared/lib/session';
import { validateBody } from '@/shared/middleware/validate-body';

import { PUT } from './route';

const call = () =>
  PUT(new NextRequest('http://localhost/api/bonuses/digital-detox/minutes', { method: 'PUT', body: '{}' }), {
    params: Promise.resolve({ key: 'digital-detox' }),
  });

describe('PUT /api/bonuses/[key]/minutes', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns 401 without a session', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce(null);
    expect((await call()).status).toBe(401);
  });

  it('returns 400 for an invalid body', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce('me');
    vi.mocked(validateBody).mockResolvedValueOnce(NextResponse.json({ error: 'VALIDATION_ERROR' }, { status: 400 }));
    expect((await call()).status).toBe(400);
    expect(logBonusMinutesService).not.toHaveBeenCalled();
  });

  it('passes key and body to the service', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce('me');
    vi.mocked(validateBody).mockResolvedValueOnce({ data: { minutes: 12 } } as never);
    vi.mocked(logBonusMinutesService).mockResolvedValueOnce({ data: { error: 'BONUS_MISSED' }, status: 409 });
    expect((await call()).status).toBe(409);
    expect(logBonusMinutesService).toHaveBeenCalledWith('me', 'digital-detox', { minutes: 12 }, 'ka');
  });

  it('returns 500 when the service throws', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce('me');
    vi.mocked(validateBody).mockResolvedValueOnce({ data: {} } as never);
    vi.mocked(logBonusMinutesService).mockRejectedValueOnce(new Error('db'));
    expect((await call()).status).toBe(500);
  });
});
