import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/profile/repository/profile.repository', () => ({ profileRepository: { updateById: vi.fn() } }));

import { profileRepository } from '@/features/profile/repository/profile.repository';
import { saveCelebrationsService } from '@/features/profile/service/celebrations.service';

const USER = 'a'.repeat(24);

describe('saveCelebrationsService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('saves the setting on the profile', async () => {
    vi.mocked(profileRepository.updateById).mockResolvedValueOnce(true);
    expect(await saveCelebrationsService(USER, { enabled: false })).toEqual({ data: { enabled: false }, status: 200 });
    expect(profileRepository.updateById).toHaveBeenCalledWith(USER, { celebrations: false });
  });

  it('returns 404 when the user is gone', async () => {
    vi.mocked(profileRepository.updateById).mockResolvedValueOnce(false);
    expect((await saveCelebrationsService(USER, { enabled: true })).status).toBe(404);
  });
});
