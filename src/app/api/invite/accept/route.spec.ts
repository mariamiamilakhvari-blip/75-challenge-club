import { NextRequest, NextResponse } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { startInviteService } from '@/features/team/service/invite.service';
import { sessionReader } from '@/shared/lib/session';
import { validateBody } from '@/shared/middleware/validate-body';

import { POST } from './route';

vi.mock('@/features/team/service/invite.service', () => ({ startInviteService: vi.fn() }));
vi.mock('@/shared/lib/session', () => ({ sessionReader: { currentUserId: vi.fn() } }));
vi.mock('@/shared/middleware/validate-body', () => ({ validateBody: vi.fn() }));

const CODE = 'k7m2xq9p';
const makeRequest = () => new NextRequest('http://localhost/api/invite/accept', { method: 'POST', body: JSON.stringify({ code: CODE }) });

describe('POST /api/invite/accept', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns 400 on an invalid code', async () => {
    vi.mocked(validateBody).mockResolvedValueOnce(NextResponse.json({ error: 'VALIDATION_ERROR' }, { status: 400 }));
    expect((await POST(makeRequest())).status).toBe(400);
  });

  it('works without a session: remembers the code and sends the friend to sign up', async () => {
    vi.mocked(validateBody).mockResolvedValueOnce({ data: { code: CODE } });
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce(null);
    vi.mocked(startInviteService).mockResolvedValueOnce({ data: { remember: true, next: '/sign-up', confirmName: null }, status: 200 });
    const res = await POST(makeRequest());
    expect(startInviteService).toHaveBeenCalledWith(null, CODE);
    expect(await res.json()).toEqual({ remember: true, next: '/sign-up', confirmName: null });
    const cookie = res.cookies.get('invite_code');
    expect(cookie?.value).toBe(CODE);
    expect(cookie?.httpOnly).toBe(true);
    // readable flag so the signed-in app knows to settle it after sign-in
    expect(res.cookies.get('invite_pending')?.value).toBe('1');
  });

  it('does not set the cookie when the invite was settled right away', async () => {
    vi.mocked(validateBody).mockResolvedValueOnce({ data: { code: CODE } });
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce('me');
    vi.mocked(startInviteService).mockResolvedValueOnce({ data: { remember: false, next: '/team', confirmName: null }, status: 200 });
    const res = await POST(makeRequest());
    expect(res.cookies.get('invite_code')).toBeUndefined();
  });

  it('passes INVALID_INVITE through', async () => {
    vi.mocked(validateBody).mockResolvedValueOnce({ data: { code: CODE } });
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce(null);
    vi.mocked(startInviteService).mockResolvedValueOnce({ data: { error: 'INVALID_INVITE' }, status: 404 });
    expect((await POST(makeRequest())).status).toBe(404);
  });
});
