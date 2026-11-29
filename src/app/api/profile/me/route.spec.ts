import { beforeEach, describe, expect, it, vi } from 'vitest';

import { deleteAccountService } from '@/features/profile/service/account.service';
import { getMyProfileService } from '@/features/profile/service/profile.service';
import { sessionReader } from '@/shared/lib/session';

import { DELETE, GET } from './route';

vi.mock('@/features/profile/service/profile.service', () => ({ getMyProfileService: vi.fn() }));
vi.mock('@/features/profile/service/account.service', () => ({ deleteAccountService: vi.fn() }));
vi.mock('@/shared/lib/session', () => ({ sessionReader: { currentUserId: vi.fn() } }));

describe('GET /api/profile/me', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns 401 without session', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce(null);
    const res = await GET();
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: 'UNAUTHORIZED' });
  });

  it('returns service result', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce('507f1f77bcf86cd799439011');
    vi.mocked(getMyProfileService).mockResolvedValueOnce({ data: { error: 'NOT_FOUND' }, status: 404 });
    const res = await GET();
    expect(res.status).toBe(404);
  });

  it('returns 500 when service throws', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce('507f1f77bcf86cd799439011');
    vi.mocked(getMyProfileService).mockRejectedValueOnce(new Error('DB'));
    const res = await GET();
    expect(res.status).toBe(500);
  });
});

describe('DELETE /api/profile/me', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns 401 without session', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce(null);
    expect((await DELETE()).status).toBe(401);
    expect(deleteAccountService).not.toHaveBeenCalled();
  });

  it('deletes the signed-in account', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce('507f1f77bcf86cd799439011');
    vi.mocked(deleteAccountService).mockResolvedValueOnce({ data: { deleted: true }, status: 200 });
    const res = await DELETE();
    expect(res.status).toBe(200);
    expect(deleteAccountService).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
  });
});
