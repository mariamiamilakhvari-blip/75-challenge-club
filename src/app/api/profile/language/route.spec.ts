import { NextRequest, NextResponse } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { saveLanguageService } from '@/features/profile/service/language.service';
import { sessionReader } from '@/shared/lib/session';
import { validateBody } from '@/shared/middleware/validate-body';

import { PUT } from './route';

vi.mock('@/features/profile/service/language.service', () => ({ saveLanguageService: vi.fn() }));
vi.mock('@/shared/lib/session', () => ({ sessionReader: { currentUserId: vi.fn() } }));
vi.mock('@/shared/middleware/validate-body', () => ({ validateBody: vi.fn() }));

const USER = '507f1f77bcf86cd799439011';

function makeRequest() {
  return new NextRequest('http://localhost/api/profile/language', {
    method: 'PUT',
    body: JSON.stringify({ language: 'en' }),
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('PUT /api/profile/language', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns 400 on invalid body', async () => {
    vi.mocked(validateBody).mockResolvedValueOnce(NextResponse.json({ error: 'VALIDATION_ERROR' }, { status: 400 }));
    const res = await PUT(makeRequest());
    expect(res.status).toBe(400);
    expect(res.cookies.get('NEXT_LOCALE')).toBeUndefined();
  });

  it('only sets the cookie when signed out', async () => {
    vi.mocked(validateBody).mockResolvedValueOnce({ data: { language: 'en' } });
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce(null);
    const res = await PUT(makeRequest());
    expect(res.status).toBe(200);
    expect(saveLanguageService).not.toHaveBeenCalled();
    expect(res.cookies.get('NEXT_LOCALE')?.value).toBe('en');
  });

  it('saves to the profile and sets the cookie when signed in', async () => {
    vi.mocked(validateBody).mockResolvedValueOnce({ data: { language: 'en' } });
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce(USER);
    vi.mocked(saveLanguageService).mockResolvedValueOnce({ data: { language: 'en' }, status: 200 });
    const res = await PUT(makeRequest());
    expect(saveLanguageService).toHaveBeenCalledWith(USER, { language: 'en' });
    expect(res.cookies.get('NEXT_LOCALE')?.value).toBe('en');
  });

  it('does not set the cookie when the profile save fails', async () => {
    vi.mocked(validateBody).mockResolvedValueOnce({ data: { language: 'en' } });
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce(USER);
    vi.mocked(saveLanguageService).mockResolvedValueOnce({ data: { error: 'NOT_FOUND' }, status: 404 });
    const res = await PUT(makeRequest());
    expect(res.status).toBe(404);
    expect(res.cookies.get('NEXT_LOCALE')).toBeUndefined();
  });

  it('returns 500 when the service throws', async () => {
    vi.mocked(validateBody).mockResolvedValueOnce({ data: { language: 'en' } });
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce(USER);
    vi.mocked(saveLanguageService).mockRejectedValueOnce(new Error('boom'));
    expect((await PUT(makeRequest())).status).toBe(500);
  });
});
