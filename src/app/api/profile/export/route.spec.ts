import { beforeEach, describe, expect, it, vi } from 'vitest';

import { exportMyDataService } from '@/features/profile/service/data-export.service';
import { sessionReader } from '@/shared/lib/session';

import { GET } from './route';

vi.mock('@/features/profile/service/data-export.service', () => ({ exportMyDataService: vi.fn() }));
vi.mock('@/shared/lib/session', () => ({ sessionReader: { currentUserId: vi.fn() } }));

describe('GET /api/profile/export', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns 401 without a session', async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce(null);
    expect((await GET()).status).toBe(401);
    expect(exportMyDataService).not.toHaveBeenCalled();
  });

  it("downloads the signed-in user's data as a private JSON file", async () => {
    vi.mocked(sessionReader.currentUserId).mockResolvedValueOnce('me');
    vi.mocked(exportMyDataService).mockResolvedValueOnce({ data: { exportedAt: 'x' } as never, status: 200 });
    const res = await GET();
    expect(res.status).toBe(200);
    expect(exportMyDataService).toHaveBeenCalledWith('me');
    expect(res.headers.get('content-disposition')).toContain('attachment');
    expect(res.headers.get('cache-control')).toBe('private, no-store');
  });
});
