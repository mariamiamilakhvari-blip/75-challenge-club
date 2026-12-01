import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/profile/repository/profile.repository', () => ({ profileRepository: { updateById: vi.fn() } }));

import { profileRepository } from '@/features/profile/repository/profile.repository';
import { saveLanguageService } from '@/features/profile/service/language.service';

const USER = 'a'.repeat(24);

describe('saveLanguageService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('saves the language on the profile', async () => {
    vi.mocked(profileRepository.updateById).mockResolvedValueOnce(true);
    expect(await saveLanguageService(USER, { language: 'en' })).toEqual({ data: { language: 'en' }, status: 200 });
    expect(profileRepository.updateById).toHaveBeenCalledWith(USER, { language: 'en' });
  });

  it('returns 404 when the user is gone', async () => {
    vi.mocked(profileRepository.updateById).mockResolvedValueOnce(false);
    expect((await saveLanguageService(USER, { language: 'ka' })).status).toBe(404);
  });
});
