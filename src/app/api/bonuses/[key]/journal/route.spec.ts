import { NextRequest, NextResponse } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/bonus/service/bonus-journal.service', () => ({ saveBonusJournalService: vi.fn() }));
vi.mock('@/shared/lib/session', () => ({ sessionReader: { currentUserId: vi.fn() } }));
vi.mock('@/shared/middleware/validate-body', () => ({ validateBody: vi.fn() }));

import { saveBonusJournalService } from '@/features/bonus/service/bonus-journal.service';
import { sessionReader } from '@/shared/lib/session';
import { validateBody } from '@/shared/middleware/validate-body';

import { PUT } from './route';

const call = () =>
  PUT(new NextRequest('http://localhost/api/bonuses/digital-detox/journal', { method: 'PUT', body: '{}' }), {
    params: Promise.resolve({ key: 'digital-detox' }),
  });

describe('PUT /api/bonuses/[key]/journal', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns 401 without a session', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce(null);
    expect((await call()).status).toBe(401);
  });

  it('returns 400 for an invalid body', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce('me');
    vi.mocked(validateBody).mockResolvedValueOnce(NextResponse.json({ error: 'VALIDATION_ERROR' }, { status: 400 }));
    expect((await call()).status).toBe(400);
    expect(saveBonusJournalService).not.toHaveBeenCalled();
  });

  it('passes key and body to the service', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce('me');
    vi.mocked(validateBody).mockResolvedValueOnce({ data: { reflection: 'A lot' } } as never);
    vi.mocked(saveBonusJournalService).mockResolvedValueOnce({ data: { error: 'NOT_COMPLETED' }, status: 409 });
    expect((await call()).status).toBe(409);
    expect(saveBonusJournalService).toHaveBeenCalledWith('me', 'digital-detox', { reflection: 'A lot' }, 'ka');
  });

  it('returns 500 when the service throws', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce('me');
    vi.mocked(validateBody).mockResolvedValueOnce({ data: {} } as never);
    vi.mocked(saveBonusJournalService).mockRejectedValueOnce(new Error('db'));
    expect((await call()).status).toBe(500);
  });
});
