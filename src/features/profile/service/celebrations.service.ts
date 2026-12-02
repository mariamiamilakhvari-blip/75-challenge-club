import { profileRepository } from '@/features/profile/repository/profile.repository';
import { CelebrationsType } from '@/features/profile/validations/profile.validation';
import { ServiceResult } from '@/shared/types/common';

/** Turns celebrations (confetti, day-complete card, milestone screens) on or off for every device. */
export async function saveCelebrationsService(userId: string, input: CelebrationsType): Promise<ServiceResult<CelebrationsType>> {
  const saved = await profileRepository.updateById(userId, { celebrations: input.enabled });
  if (!saved) return { data: { error: 'NOT_FOUND' }, status: 404 };
  return { data: { enabled: input.enabled }, status: 200 };
}
