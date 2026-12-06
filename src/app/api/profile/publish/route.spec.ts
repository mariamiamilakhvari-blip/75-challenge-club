import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { publishWithInviteService } from '@/features/team/service/invite.service';
import { sessionReader } from '@/shared/lib/session';

import { POST } from './route';

vi.mock('@/features/team/service/invite.service', () => ({ publishWithInviteService: vi.fn() }));
vi.mock('@/shared/lib/session', () => ({ sessionReader: { currentUserId: vi.fn() } }));

const USER = '507f1f77bcf86cd799439011';

function makeRequest(cookie?: string) {
  return new NextRequest('http://localhost/api/profile/publish', {
    method: 'POST',
    headers: cookie ? { cookie } : {},
  });
}

describe('POST /api/profile/publish', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns 401 without session', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce(null);
    const res = await POST(makeRequest());
    expect(res.status).toBe(401);
  });

  it('returns 400 MISSING_REQUIRED from service', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce(USER);
    vi.mocked(publishWithInviteService).mockResolvedValueOnce({ data: { error: 'MISSING_REQUIRED' }, status: 400 });
    const res = await POST(makeRequest());
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'MISSING_REQUIRED' });
    expect(publishWithInviteService).toHaveBeenCalledWith(USER, null);
  });

  it('settles a remembered invite and clears the cookie', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce(USER);
    vi.mocked(publishWithInviteService).mockResolvedValueOnce({ data: { invite: 'joined', next: '/team' } as never, status: 200 });
    const res = await POST(makeRequest('invite_code=k7m2xq9p'));
    expect(publishWithInviteService).toHaveBeenCalledWith(USER, 'k7m2xq9p');
    expect(res.cookies.get('invite_code')?.value).toBe('');
  });

  it('ignores a malformed invite cookie', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce(USER);
    vi.mocked(publishWithInviteService).mockResolvedValueOnce({ data: { invite: null, next: '/discover' } as never, status: 200 });
    await POST(makeRequest('invite_code=<script>'));
    expect(publishWithInviteService).toHaveBeenCalledWith(USER, null);
  });
});
