import { NextRequest, NextResponse } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { acceptTermsService } from '@/features/profile/service/profile.service';
import { sessionReader } from '@/shared/lib/session';
import { validateBody } from '@/shared/middleware/validate-body';

import { PUT } from './route';

vi.mock('@/features/profile/service/profile.service', () => ({ acceptTermsService: vi.fn() }));
vi.mock('@/shared/lib/session', () => ({ sessionReader: { currentUserId: vi.fn() } }));
vi.mock('@/shared/middleware/validate-body', () => ({ validateBody: vi.fn() }));

const call = () =>
  PUT(new NextRequest('http://localhost/api/profile/consent', { method: 'PUT', body: JSON.stringify({ accepted: true }) }));

describe('PUT /api/profile/consent', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns 401 without a session', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce(null);
    expect((await call()).status).toBe(401);
    expect(acceptTermsService).not.toHaveBeenCalled();
  });

  it('returns 400 when the box is not ticked', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce('me');
    vi.mocked(validateBody).mockResolvedValueOnce(NextResponse.json({ error: 'VALIDATION_ERROR' }, { status: 400 }));
    expect((await call()).status).toBe(400);
    expect(acceptTermsService).not.toHaveBeenCalled();
  });

  it('saves the consent for the signed-in user only', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce('me');
    vi.mocked(validateBody).mockResolvedValueOnce({ data: { accepted: true } } as never);
    vi.mocked(acceptTermsService).mockResolvedValueOnce({ data: { needsConsent: false } as never, status: 200 });
    expect((await call()).status).toBe(200);
    expect(acceptTermsService).toHaveBeenCalledWith('me');
  });
});
