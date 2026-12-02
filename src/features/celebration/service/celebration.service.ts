import { UserDocument } from '@/features/auth/schema/user.schema';
import { TodayCelebrations } from '@/features/celebration/types/celebration.types';
import { MilestoneSeenType } from '@/features/celebration/validations/celebration.validation';
import { profileRepository } from '@/features/profile/repository/profile.repository';
import { ServiceResult } from '@/shared/types/common';
import { seenMilestones } from '@/shared/utils/celebration';

/** Celebration settings for the Today view. Old profiles without the fields default to on / nothing seen. */
export function buildTodayCelebrations(user: UserDocument): TodayCelebrations {
  return {
    enabled: user.celebrations ?? true,
    milestonesSeen: seenMilestones(user.milestonesSeen ?? [], user.streakStart ?? ''),
  };
}

/** Remembers that a milestone screen was shown in the current attempt (attempt id = streakStart). */
export async function markMilestoneSeenService(
  userId: string,
  input: MilestoneSeenType
): Promise<ServiceResult<{ day: number }>> {
  const user = await profileRepository.findById(userId);
  if (!user) return { data: { error: 'NOT_FOUND' }, status: 404 };
  if (!user.published || !user.streakStart) return { data: { error: 'NOT_PUBLISHED' }, status: 403 };

  await profileRepository.addMilestoneSeen(userId, user.streakStart, input.day);
  return { data: { day: input.day }, status: 200 };
}
