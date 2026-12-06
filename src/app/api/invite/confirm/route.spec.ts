import { NextRequest, NextResponse } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { confirmInviteService } from '@/features/team/service/invite.service';
import { sessionReader } from '@/shared/lib/session';
import { validateBody } from '@/shared/middleware/validate-body';

import { POST } from './route';

vi.mock('@/features/team/service/invite.service', () => ({ confirmInviteService: vi.fn() }));
vi.mock('@/shared/lib/session', () => ({ sessionReader: { currentUserId: vi.fn() } }));
vi.mock('@/shared/middleware/validate-body', () => ({ validateBody: vi.fn() }));

const makeRequest = (cookie?: string) =>
  new NextRequest('http://localhost/api/invite/confirm', {
    method: 'POST',
    body: JSON.stringify({ join: true }),
    headers: cookie ? { cookie } : {},
  });

describe('POST /api/invite/confirm', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns 401 without a session', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce(null);
    expect((await POST(makeRequest())).status).toBe(401);
  });

  it('returns 400 on an invalid body', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce('me');
    vi.mocked(validateBody).mockResolvedValueOnce(NextResponse.json({ error: 'VALIDATION_ERROR' }, { status: 400 }));
    expect((await POST(makeRequest())).status).toBe(400);
  });

  it('returns 404 NO_INVITE without a remembered code', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce('me');
    vi.mocked(validateBody).mockResolvedValueOnce({ data: { join: true } });
    expect((await POST(makeRequest())).status).toBe(404);
  });

  it('switches on "Leave and join" and forgets the invite', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce('me');
    vi.mocked(validateBody).mockResolvedValueOnce({ data: { join: true } });
    vi.mocked(confirmInviteService).mockResolvedValueOnce({ data: { next: '/team', confirmName: null }, status: 200 });
    const res = await POST(makeRequest('invite_code=k7m2xq9p; invite_pending=1'));
    expect(confirmInviteService).toHaveBeenCalledWith('me', 'k7m2xq9p', true);
    expect(await res.json()).toEqual({ next: '/team', confirmName: null });
    expect(res.cookies.get('invite_code')?.value).toBe('');
    expect(res.cookies.get('invite_pending')?.value).toBe('');
  });
});
