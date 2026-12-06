import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { resumeInviteService } from '@/features/team/service/invite.service';
import { sessionReader } from '@/shared/lib/session';

import { POST } from './route';

vi.mock('@/features/team/service/invite.service', () => ({ resumeInviteService: vi.fn() }));
vi.mock('@/shared/lib/session', () => ({ sessionReader: { currentUserId: vi.fn() } }));

const makeRequest = (cookie?: string) =>
  new NextRequest('http://localhost/api/invite/resume', { method: 'POST', headers: cookie ? { cookie } : {} });

describe('POST /api/invite/resume', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns 401 without a session', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce(null);
    expect((await POST(makeRequest('invite_code=k7m2xq9p'))).status).toBe(401);
  });

  it('does nothing (and clears the flag) without a remembered code', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce('me');
    const res = await POST(makeRequest('invite_pending=1'));
    expect(await res.json()).toEqual({ next: null, confirmName: null });
    expect(resumeInviteService).not.toHaveBeenCalled();
    expect(res.cookies.get('invite_pending')?.value).toBe('');
  });

  it('joins directly and forgets the invite', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce('me');
    vi.mocked(resumeInviteService).mockResolvedValueOnce({ data: { clear: true, next: '/team', confirmName: null }, status: 200 });
    const res = await POST(makeRequest('invite_code=k7m2xq9p; invite_pending=1'));
    expect(resumeInviteService).toHaveBeenCalledWith('me', 'k7m2xq9p');
    expect(await res.json()).toEqual({ next: '/team', confirmName: null });
    expect(res.cookies.get('invite_code')?.value).toBe('');
  });

  it('keeps the invite while waiting for the switch answer', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce('me');
    vi.mocked(resumeInviteService).mockResolvedValueOnce({ data: { clear: false, next: null, confirmName: 'Nino' }, status: 200 });
    const res = await POST(makeRequest('invite_code=k7m2xq9p; invite_pending=1'));
    expect(await res.json()).toEqual({ next: null, confirmName: 'Nino' });
    expect(res.cookies.get('invite_code')).toBeUndefined();
  });
});
