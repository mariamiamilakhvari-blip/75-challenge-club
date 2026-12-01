import { profileRepository } from '@/features/profile/repository/profile.repository';
import { LanguageType } from '@/features/profile/validations/profile.validation';
import { ServiceResult } from '@/shared/types/common';

/** Remembers the UI language on the profile, so every device shows it after sign-in. */
export async function saveLanguageService(userId: string, input: LanguageType): Promise<ServiceResult<LanguageType>> {
  const saved = await profileRepository.updateById(userId, { language: input.language });
  if (!saved) return { data: { error: 'NOT_FOUND' }, status: 404 };
  return { data: { language: input.language }, status: 200 };
}
